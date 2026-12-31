# PafStat V15.2 · Déploiement Netlify

Version pour un groupe privé d’adultes. Aucun profil fictif et aucune activité de démonstration au premier lancement.

## V15

Dans Amis, ouvre Messages sur la fiche de la personne. Le fil ouvert s’actualise toutes les 12 secondes lorsque la page est visible. Les 50 derniers éléments de chaque conversation, y compris les défis et invitations, sont stockés sur le serveur dans le même espace Netlify Blobs que les profils. Pas de chiffrement de bout en bout. La suppression de l’amitié ou d’un profil efface le fil des deux côtés. Réservé à un petit groupe d’adultes de confiance.

Défier mon pote propose 12 questions. Toucher une préférence envoie le défi. Le serveur ne révèle la réponse au destinataire qu’après son pari. Passer efface la réponse. Une invitation de ligue nécessite une confirmation avant adhésion.

Dans Avatar, choisis le modèle et ouvre EXTRA. Les tenues sont disponibles pour tous les modèles. Le choix du modèle et la tenue restent sur cet appareil. Si tu actives le partage du portrait, le dessin inclut le symbole du modèle. La personnalisation enregistrée, la participation à une ligue et le passage au Nouvel An donnent des succès liés au profil synchronisé. Les tenues d’ancienneté utilisent la date du profil ou du premier lancement en mode local. Les étoiles des fêtes sont temporaires. Aucun objectif de fréquence sexuelle.

## Nouveautés V12

Inviter ouvre le partage du code ami et du lien. Le destinataire confirme la demande. Profil affiche deux moyennes circulaires et une répartition par heure de Paris, sur cet appareil uniquement. Les entrées sans heure sont exclues. Une étoile confirme chaque ajout de paf sur l’accueil, même si les animations sont réduites.

## Mise à jour V10

Remplace PafStat.zip dans le dépôt existant et conserve le même site Netlify. Ferme les anciens onglets avant de rouvrir le site sur le navigateur habituel. Ne supprime pas le stockage. La première synchronisation conserve le plus grand compteur pour chaque date entre la V10 et le serveur, sans additionner deux copies du même historique.

Local signifie que le journal est conservé dans ce navigateur uniquement. Sauvé confirme la dernière synchronisation des totaux quotidiens de pafs. En attente indique que le réseau ou le serveur doit être vérifié. Ouvre le bouton à côté de PafStat pour synchroniser et conserver ton code privé de récupération dans un gestionnaire de mots de passe. Ce code donne tous les droits sur le profil. Ne le partage jamais. Pour le restaurer, utilise Local puis Retrouver mon profil sur le même site. Les heures, notes, photos et séances de sport ne sont jamais restaurées depuis le serveur.

## Depuis un téléphone

1. Dépose PafStat.zip sans le décompresser à la racine d’un dépôt GitHub privé. Ne mets aucun autre ZIP dans ce dépôt.
2. Sur Netlify, importe le dépôt depuis GitHub et sélectionne sa branche principale. Laisse le dossier de base vide.
3. Dans Build command, colle la commande ci-dessous. Elle extrait les fichiers, installe les dépendances verrouillées et exécute les tests.

```sh
unzip -o PafStat.zip && npm ci && npm test
```

4. Indique public dans Publish directory. Le dossier des fonctions est netlify/functions. Utilise Node 22 ou 24. Aucune clé à renseigner.
5. Lance le déploiement. Seul le contenu de public doit être servi comme site. Vérifie que le journal de déploiement indique la fonction social.
6. Ouvre l’adresse HTTPS depuis Safari. Pour une installation sur l’écran d’accueil, ouvre ensuite l’application depuis son icône avant de créer ton profil.
7. Teste avec deux pseudos fictifs sur deux appareils. Depuis Classement, crée une ligue, copie le code et rejoins-la depuis l’autre téléphone. Ajoute un paf puis actualise le classement. Vérifie qu’une séance de sport ne change pas le classement. Supprime les profils de test.

## Depuis un ordinateur

Si tu décompresses le ZIP avant de placer les fichiers dans Git, conserve les sous-dossiers. Le fichier netlify.toml à la racine configure alors la commande npm test, le dossier public et les fonctions. Ne lance pas la commande unzip sur un dépôt déjà décompressé.

## Utilisation

- L’accueil sauvegarde immédiatement l’activité. Annuler reste disponible quelques secondes. Profil permet de corriger un jour, d’ajouter une entrée passée ou de saisir une évaluation et une photo facultatives. La date de référence est celle de Paris.
- Balaye le calendrier horizontalement pour changer de mois. Le titre du mois bascule vers la vue annuelle. La moyenne porte sur les jours depuis la première entrée de la catégorie.
- La création du profil social active le partage des totaux quotidiens de toutes les dates avec les amis acceptés et les membres de chaque ligue commune. Ces personnes peuvent en déduire ton activité récente. Les rapports sexuels sont exclus. Les alertes restent dans l’application, avec actualisation à la réouverture et toutes les minutes au premier plan.
- Le classement commence le jour de l’adhésion. Les scores mensuels sont archivés à la première consultation du nouveau mois, selon la dernière synchronisation avant la clôture. Les corrections ultérieures influencent le général. Quitter une ligue retire la ligne du membre des archives. Le dernier départ supprime la ligue.
- Profil → … permet de supprimer le profil social en ligne. Effacer le journal est une action distincte. Supprime le profil avant d’effacer les données du navigateur pour éviter de perdre l’accès à des données encore sur le serveur.

## Limites de cette version

Le journal local, les photos compressées et le jeton de connexion sont dans le stockage du navigateur, sans chiffrement applicatif local. Le volume des photos est limité par ce stockage. Une erreur de quota empêche une nouvelle saisie jusqu'au retrait de photos. Les totaux ne sont synchronisés qu’après création du profil et à la reprise de la connexion. Le serveur stocke les pseudos et agrégats, accessibles à l’administrateur du projet.

Cette version est destinée à des essais privés. Elle limite les profils à 100 et les ligues à 12 par personne. L’adresse du site n’est pas un contrôle d’accès. Les inscriptions sont ouvertes aux visiteurs connaissant le lien, avec déclaration de majorité. Avant une ouverture publique, prévoir authentification récupérable, protection contre les abus, examen de confidentialité et des durées de conservation, stockage adapté au volume et tests sur iPhone réel.

## Tester sur ordinateur

Installe Node.js 22 ou 24. Dans le dossier décompressé, exécute npm ci, puis npm test et npm run dev. Ouvre http://127.0.0.1:8050. Le serveur local de test conserve les profils en mémoire jusqu’à son arrêt. Utilise des profils de navigateur temporaires pour les tests.

Documentation Netlify :
https://docs.netlify.com/start/choose-your-path/
https://docs.netlify.com/build/data-and-storage/netlify-blobs/

## V10 · Avatar local

Touche Avatar puis Importer. Utilise une photo de face, bien éclairée, avec une seule personne. Zoome ou décale le cadrage si besoin. Après création, ajuste les couleurs et la coupe, puis enregistre. Le dessin est une interprétation stylisée, avec une sélection limitée de formes. Les lunettes et la couleur des yeux se règlent manuellement.

La détection et les 68 repères du visage sont calculés dans le navigateur grâce aux modèles embarqués de @vladmandic/face-api 1.7.15. La photo du studio et les repères ne sont pas enregistrés. Le navigateur conserve les réglages du dessin et sa miniature. Les amis et les membres des ligues ne voient la miniature que si tu actives le partage. Pour retirer un ancien portrait partagé, décoche la case et enregistre en ligne.

Aucune clé ni variable d’environnement pour le dessin. Après migration de la V3, retire les anciennes variables liées aux portraits si elles ne servent plus. La synchronisation sociale nécessite toujours le déploiement du projet complet. Le fichier autonome de démonstration inclut les modèles et les profils fictifs.
Les petits cœurs indiquent les rapports du jour, du mois et de l’année. Ces chiffres restent locaux et ne comptent pas dans les ligues. Les effets BD sont silencieux et respectent le réglage de réduction des animations.
