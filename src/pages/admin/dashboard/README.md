# Dashboard Administrateur

## Vue d'ensemble

Le dashboard administrateur est une interface moderne et responsive qui fournit une vue d'ensemble complète de l'activité commerciale de l'application LeCastor.

## Fonctionnalités

### 📊 Statistiques en temps réel
- **Ventes totales** : Montant total des ventes avec tendance
- **Commandes** : Nombre total de commandes
- **Clients** : Nombre total de clients inscrits
- **Produits** : Nombre total de produits disponibles

### 📈 Graphiques de tendances
- **Évolution des ventes** : Graphique linéaire des ventes
- **Évolution des commandes** : Graphique en barres des commandes
- **Évolution des clients** : Graphique linéaire des inscriptions clients
- **Périodes** : 7 jours, 30 jours, 3 mois, 1 an

### 🛒 Commandes récentes
- Liste des 5 dernières commandes
- Statuts colorés (Livré, En cours, En attente, Annulé)
- Navigation directe vers les détails des commandes

### ⚡ Actions rapides
- Ajouter un produit
- Créer un client
- Gérer les commandes
- Créer des coupons
- Gérer la newsletter
- Configurer les notifications
- Accéder aux paramètres
- Générer des rapports

### 🚨 Alertes intelligentes
- Alertes automatiques basées sur les données
- Notifications pour les actions requises
- Liens directs vers les sections concernées

## Architecture

### Composants principaux

#### `Dashboard.jsx`
- Composant principal qui orchestre tous les éléments
- Gestion de l'état global et de la navigation
- Intégration avec le hook `useDashboard`

#### `StatCard.jsx`
- Affichage des métriques principales
- Animations et interactions
- Formatage automatique des valeurs (devise, nombres)

#### `TrendChart.jsx`
- Graphiques SVG personnalisés
- Support des graphiques linéaires et en barres
- Sélecteur de période intégré

#### `RecentOrders.jsx`
- Liste des commandes récentes
- Gestion des statuts avec icônes
- Navigation vers les détails

#### `QuickActions.jsx`
- Grille d'actions rapides
- Navigation directe vers les sections
- Animations au survol

#### `DashboardAlerts.jsx`
- Système d'alertes contextuelles
- Types d'alertes : info, warning, error, success
- Actions intégrées

#### `InfoWidget.jsx`
- Widgets d'information supplémentaires
- Personnalisation des couleurs
- Affichage des tendances

#### `DashboardSkeleton.jsx`
- Écran de chargement avec animations
- Représentation fidèle de la structure finale
- Amélioration de l'expérience utilisateur

### Hook personnalisé

#### `useDashboard.js`
- Gestion centralisée de l'état
- Chargement des données en parallèle
- Calcul automatique des statistiques
- Génération des alertes intelligentes
- Gestion des erreurs

### Services

#### `dashboardService.js`
- Interface avec l'API backend
- Endpoints pour les statistiques
- Gestion de l'authentification

## Intégration Backend

### Endpoints utilisés
- `/api/orders` - Récupération des commandes
- `/api/clients` - Récupération des clients
- `/api/products` - Récupération des produits
- `/api/payments` - Récupération des paiements

### Authentification
- Utilisation du token JWT stocké dans localStorage
- Headers d'autorisation automatiques
- Gestion des erreurs d'authentification

## Technologies utilisées

- **React 18** avec hooks modernes
- **Framer Motion** pour les animations
- **Lucide React** pour les icônes
- **Tailwind CSS** pour le styling
- **Axios** pour les requêtes HTTP
- **React Router** pour la navigation

## Responsive Design

- **Mobile First** : Optimisé pour les petits écrans
- **Grid adaptatif** : Colonnes qui s'adaptent à la taille d'écran
- **Touch friendly** : Interactions optimisées pour le tactile
- **Breakpoints** : sm, md, lg, xl

## Performance

- **Chargement parallèle** : Données chargées simultanément
- **Lazy loading** : Composants chargés à la demande
- **Memoization** : Optimisation des re-renders
- **Skeleton loading** : Feedback visuel pendant le chargement

## Personnalisation

### Couleurs
- Palette de couleurs cohérente
- Support des thèmes sombres/clairs
- Variables CSS personnalisables

### Animations
- Transitions fluides entre les états
- Animations d'entrée et de sortie
- Micro-interactions au survol

## Maintenance

### Ajout de nouvelles métriques
1. Créer un nouveau composant ou utiliser `InfoWidget`
2. Ajouter la logique dans `useDashboard`
3. Intégrer dans le composant principal

### Modification des graphiques
1. Étendre `TrendChart` avec de nouveaux types
2. Ajouter les données dans le hook
3. Mettre à jour l'affichage

### Nouvelles alertes
1. Ajouter la logique dans `generateAlerts`
2. Définir le type et l'action
3. Tester l'affichage

## Tests

### Composants
- Tests unitaires pour chaque composant
- Tests d'intégration pour les interactions
- Tests de régression pour les animations

### Hook
- Tests des calculs de statistiques
- Tests de gestion d'erreur
- Tests de performance

## Déploiement

- Build optimisé pour la production
- Compression des assets
- Cache des ressources statiques
- Monitoring des performances

## Support

Pour toute question ou problème :
1. Vérifier la console du navigateur
2. Contrôler les logs du backend
3. Tester les endpoints API
4. Vérifier l'authentification
