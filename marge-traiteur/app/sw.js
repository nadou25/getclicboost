// Service worker de l’application Marge Traiteur en hébergement statique (sans serveur).
// Le logiciel n’est publié que chiffré. La page d’accès le déchiffre avec la clé de l’acheteur et le dépose dans le cache ;
// ce service worker le sert ensuite, même sans connexion, et reprend les nouvelles versions avec la clé gardée sur l’appareil.
// Coffre : en hébergement statique, le logiciel n’est publié que chiffré (AES-256-GCM).
// Format d’un coffre : 12 octets de vecteur, puis le texte chiffré suivi de son sceau.
// La clé (32 octets, écrits en base64 pour adresse web) figure dans l’adresse de la page de livraison remise à l’acheteur.
const FORME_CLE=/^[A-Za-z0-9_-]{43}$/, CACHE='marge-traiteur-s1', ETIQUETTE_FICHIER='marge-traiteur/fichier', ETIQUETTE_APP='marge-traiteur/app';
// L’étiquette lie chaque coffre à son usage : un coffre mis à la place d’un autre ne s’ouvre pas.
async function dechiffrer(cle,octets,etiquette){
 if(!FORME_CLE.test(cle))throw Error('Clé invalide.');
 const brut=Uint8Array.from(atob(cle.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const cleAes=await crypto.subtle.importKey('raw',brut,'AES-GCM',false,['decrypt']);
 const clair=await crypto.subtle.decrypt({name:'AES-GCM',iv:octets.slice(0,12),additionalData:new TextEncoder().encode(etiquette)},cleAes,octets.slice(12));
 return new TextDecoder().decode(clair);
}
// Réponse gardée pour le logiciel déchiffré, avec les mêmes protections que la version servie par un serveur.
const reponseLogiciel=html=>new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: 'self';connect-src 'none';object-src 'none';base-uri 'none';manifest-src 'self';worker-src 'self';frame-ancestors 'none';form-action 'none'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const FAMILLE='marge-traiteur-', PAGE='/marge-traiteur/app/', COFFRE=PAGE+'app.bin', CLE=PAGE+'cle';
const FIXES=['manifest.webmanifest','icone-192.png','icone-512.png','icone-masque-512.png'].map(nom=>PAGE+nom);
const garde=chemin=>caches.open(CACHE).then(c=>c.match(chemin));
// Une nouvelle version de ce service worker reprend le logiciel et la clé déjà sur l’appareil avant d’effacer les anciens caches.
async function reprendreAnciens(){
 const cache=await caches.open(CACHE), anciens=(await caches.keys()).filter(nom=>nom!==CACHE&&nom.startsWith(FAMILLE));
 for(const chemin of [PAGE,CLE]){
  if(await cache.match(chemin))continue;
  for(const nom of anciens){
   const copie=await (await caches.open(nom)).match(chemin);
   if(copie){await cache.put(chemin,copie);break}
  }
 }
 await Promise.all(anciens.map(nom=>caches.delete(nom)));
}
// Reprend la version publiée avec la clé gardée. Renvoie faux, et laisse la copie actuelle en place,
// si le réseau manque ou si la clé n’ouvre plus le coffre : le logiciel déjà sur l’appareil continue de s’ouvrir.
async function rafraichir(){
 try{
  const cle=await garde(CLE).then(reponse=>reponse?reponse.text():null);
  if(!cle)return false;
  const reponse=await fetch(COFFRE,{cache:'no-store'});
  if(!reponse.ok)return false;
  const html=await dechiffrer(cle,new Uint8Array(await reponse.arrayBuffer()),ETIQUETTE_APP);
  await (await caches.open(CACHE)).put(PAGE,reponseLogiciel(html));
  return true;
 }catch{return false}
}
// Manifeste et icônes : copie gardée tout de suite, version publiée reprise en arrière-plan.
async function reprendreFichier(chemin){
 const reponse=await fetch(chemin,{cache:'no-store'});
 if(reponse.ok&&!reponse.redirected)await (await caches.open(CACHE)).put(chemin,reponse.clone()).catch(()=>{});
 return reponse;
}
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FIXES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(reprendreAnciens().then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 if(url.pathname===PAGE){
  // Logiciel gardé : il s’ouvre tout de suite, la version publiée est reprise pour la prochaine ouverture.
  // Rien de gardé : la requête part au réseau, qui sert la page publique d’accès.
  // La page d’accès elle-même (acces/) n’est jamais interceptée : un lien de livraison atteint toujours le site.
  e.respondWith(garde(PAGE).then(copie=>{
   if(!copie)return fetch(e.request);
   e.waitUntil(rafraichir());
   return copie;
  }));
 }else if(FIXES.includes(url.pathname)){
  e.respondWith(garde(url.pathname).then(copie=>{
   const frais=reprendreFichier(url.pathname);
   if(!copie)return frais;
   e.waitUntil(frais.catch(()=>{}));
   return copie;
  }));
 }
});