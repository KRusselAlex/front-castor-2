# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run for install packages

### `npm i `

In the project directory, you can run:

### `npm run start:dev`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.


### Structure du projet

- **/api/** : Contient tous les appels aux APIs (produits, utilisateurs, panier, commandes). Vous pouvez y créer des services pour centraliser les interactions avec une API REST ou GraphQL.

- **/components/** : Composants réutilisables, tels que des boutons, des formulaires, des cartes produit, des modales, etc. Ces composants sont des éléments de base de votre interface.

- **/features/** : Composants plus complexes correspondant à des fonctionnalités spécifiques. Par exemple, un composant pour la gestion du panier d'achat, l'ajout de produits, ou la liste des produits.

- **/pages/** : Pages principales de votre application (e.g., HomePage, ProductPage, CartPage, CheckoutPage, etc.).

- **/hooks/** : Contient vos hooks personnalisés pour encapsuler la logique complexe réutilisable. Exemple : `useCart`, `useFetchProducts`.

- **/redux/** (ou **/context/**) : Gestion de l’état global de l’application. Vous pouvez utiliser Redux, Redux Toolkit, ou Context API pour centraliser l'état comme le panier, l'utilisateur connecté, etc.

- **/services/** : Gestion des services métiers comme l'authentification (authentification par JWT ou OAuth), la gestion des produits (CRUD), etc.

- **/styles/** : Contient vos fichiers CSS globaux, ou si vous utilisez des Styled Components ou Sass, c’est ici que vous pouvez les placer.

- **/utils/** : Contient les fonctions utilitaires comme la gestion des dates, les formateurs de prix, ou les fonctions de validation.





The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
