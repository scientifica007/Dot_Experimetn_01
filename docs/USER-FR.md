# PPMS 1.0.0 · Guide utilisateur

## Installation et utilisation hors ligne
Avec Node 24.22.3 et npm 11.19.1, ouvrez un terminal dans la copie de PPMS :
```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm start
```
Ouvrez http://127.0.0.1:8765 dans un navigateur récent de la famille Chromium. La première installation des dépendances nécessite Internet ; l’application n'utilise aucune ressource externe. Attendez **Disponible hors ligne**. Ensuite, l'application et le rechargement restent utilisables hors connexion dans le même profil, à la même adresse et sur le même port. Pour une nouvelle version, exportez une sauvegarde, servez les nouveaux fichiers, fermez les anciens onglets et rouvrez la même adresse.

## Projets, objectifs et tâches
Choisissez **Nouveau projet**, indiquez les dates et le statut, puis enregistrez. **Ouvrir** affiche le projet. Indiquez pour chaque objectif l'indicateur, l'unité, la référence, la cible, le sens, l'échéance et, si elle est connue, la valeur réelle. Assignez un responsable et une échéance aux tâches et sous-tâches. Recherchez ou filtrez par projet et statut. L'archivage retire un projet du portefeuille actif sans le supprimer.

## Terminer un cycle PDCA
1. **Planifier :** créez un cycle daté, notez le plan et sélectionnez au moins un objectif et une tâche existants.
2. **Réaliser :** passez à la phase suivante et consignez une activité liée à une tâche du plan et son résultat.
3. **Vérifier :** comparez résultat attendu et réel, puis indiquez le verdict et sa preuve.
4. **Agir :** documentez une correction pour chaque échec et ajoutez le bilan. Un cycle peut être clos avec une correction ouverte, mais il ne sera réussi qu'après résolution. Vous pouvez ensuite ouvrir un cycle de suivi.

Dans **Risques**, indiquez une probabilité, un impact de 1 à 5 et une mesure d'atténuation. Le score est le produit des deux notes.

## Tableau de bord et rapport
Le portefeuille ignore les projets archivés. L'avancement des tâches correspond au nombre terminé divisé par le total, sous-tâches comprises (S. O. si aucune tâche). Le progrès d'un objectif est la distance de la valeur réelle de la référence vers la cible, bornée entre 0 et 100 % (S. O. sans valeur réelle). Dans le projet, utilisez **Rapport de projet → Imprimer ou enregistrer en PDF**.

## Sauvegarde, restauration et limites
Utilisez **Exporter le JSON**. Si le téléchargement est bloqué, copiez le texte JSON en lecture seule dans un fichier UTF-8. Pour restaurer, choisissez un fichier, contrôlez le nombre d'enregistrements et confirmez seulement si vous voulez remplacer toutes les données locales. L'annulation ne change rien. L'effacement est également soumis à confirmation. Conservez vos sauvegardes hors du navigateur.

Les données sont liées au profil et à l'adresse du navigateur. Ni compte, ni synchronisation, ni collaboration. La navigation privée, l'effacement des données du navigateur et les quotas peuvent affecter la conservation. Évitez les modifications simultanées dans plusieurs onglets : la dernière écriture peut écraser des modifications. Les tailles testées avec Chromium sont 360×800 et 1366×768 ; l'impression dépend des réglages et des polices du navigateur.
