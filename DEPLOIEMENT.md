# Mise en ligne de la version `site-v3` (préparation, rien n'a été lancé)

Hébergement : OVH. Le dépôt contient une config Nginx (`deploy/nginx-cohalinkk.conf`) et une API de contact Node (`deploy/server.mjs`, service `deploy/cohalinkk-contact.service`, variables dans `deploy/contact.env.example`). On suppose donc un VPS OVH ; si c'est un hébergement mutualisé, l'API de contact devra être adaptée (à confirmer).

## Avant de toucher à la production
1. Valider ensemble la branche `site-v3` (aperçu local ou preview).
2. Sauvegarder le dossier web actuel sur le serveur (copie datée) et la conf Nginx en place.
3. Vérifier que `/etc/cohalinkk/contact.env` (BREVO_API_KEY, CONTACT_TO, CONTACT_SENDER) existe et ne change pas.

4. Cache : Nginx garde les fichiers css/js un an chez les visiteurs. Avant la mise en ligne, puis à chaque modification, ajouter un numéro de version aux liens (ex. `css/site.css?v=2`), sinon les visiteurs déjà venus garderont l'ancienne version.
5. Ajouter `DEPLOIEMENT.md` à la liste des fichiers interdits dans la conf Nginx (à côté de README.md), ou ne pas le copier sur le serveur.

## Déploiement (à faire seulement après validation)
1. Fusionner `site-v3` dans `main` (PR), ou copier les fichiers du site vers le dossier servi par Nginx.
2. Ne pas modifier la conf Nginx : elle sert déjà les `.html` (`try_files $uri $uri.html`) et redirige `colocataire`, `proprietaire`, `politique-confidentialite` vers les URLs sans `.html`.
3. `nginx -t` puis rechargement (`systemctl reload nginx`) uniquement si la conf a changé.

## Vérifications juste après
- Pages : accueil, colocataire, proprietaire, faq, blog, presse, contact, app, confidentialite, politique-confidentialite, mentions-legales, cgu (200).
- La vidéo de l'accueil se lit (`assets/v3/demo-app.mp4`) et se rejoue en boucle.
- Boutons App Store / Google Play, QR code (https://cohalinkk.fr/app.html).
- Formulaires contact et confidentialité : un envoi test arrive bien à contact@cohalinkk.fr.
- Bandeau cookies : aucun appel à googletagmanager avant « Tout accepter » ; le choix « Tout refuser » persiste.
- Google Search Console : envoyer le nouveau `sitemap.xml`.

## Retour arrière
Remettre la copie datée du dossier web (et la conf Nginx si elle a été touchée), puis recharger Nginx.
