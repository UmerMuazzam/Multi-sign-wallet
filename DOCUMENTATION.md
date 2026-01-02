# Project Overview

This project is a multi-signature wallet application built with React. It allows users to create, import, and manage multi-signature wallets, as well as generate, sign, and broadcast transactions. The application uses the Material-UI library for its components and styling, and it leverages custom hooks to manage wallet and multi-signature logic. The application's state is managed through a combination of React's built-in state management and the Context API for features like snackbar notifications.

## Technologies Used

*   **React:** A JavaScript library for building user interfaces.
*   **React Router:** For handling routing within the application.
*   **Material-UI (MUI):** A popular React UI framework for faster and easier web development.
*   **Custom Hooks:** To encapsulate and reuse stateful logic.
*   **Context API:** For managing global state, such as snackbar notifications.

## Components

This section provides a detailed explanation of each component in the application.

### `Header.jsx`

The `Header` component is responsible for rendering the main navigation bar of the application. It provides navigation links, wallet connection functionality, and a responsive design for mobile devices.

#### Key Responsibilities:

*   **Branding:** Displays the "CREATACHAIN Multisig Manager" logo and branding.
*   **Navigation:** Renders navigation links for desktop and a mobile drawer for smaller screens. The main navigation links are:
    *   `Multisig Manager` (`/create`)
    *   `Sign Transaction` (`/sign`)
*   **Wallet Management:**
    *   Handles the "Connect Wallet" flow, displaying a button to connect or a message to install the Creatachain extension if not available.
    *   Once connected, it shows the user's wallet address.
    *   Provides a popover menu on desktop with options to copy the address or disconnect.
    *   Includes a disconnect button within the mobile drawer.
*   **Routing Logic:** Contains logic to redirect the user based on their wallet connection status and whether a multi-signature wallet has been set up. For instance, if a user has a `multiSigAddress` and lands on the setup pages (`/import` or `/create`), they are redirected to their multisig dashboard.

#### Props:

*   **`hookData`** (Object): Data from the `useSigner` hook. Contains the wallet `address`, `loading` state, and functions like `connectWallet` and `disconnectWallet`.
*   **`mobileOpen`** (Boolean): A state variable that controls the visibility of the mobile navigation drawer.
*   **`handleDrawerToggle`** (Function): A function to toggle the `mobileOpen` state.
*   **`multiSigAddress`** (String | null): The address of the currently active multi-signature wallet. This is used to determine navigation links and redirects.

### `useSigner.js`

The `useSigner` hook is a core part of the application, responsible for managing the wallet connection, transaction signing, and related state. It encapsulates all the logic for interacting with the Creatachain browser extension.

#### Key Responsibilities:

*   **Wallet Connection:**
    *   `connectWallet`: Prompts the user to connect their Creatachain extension. It handles cases where the extension is not installed by opening the Chrome Web Store.
    *   `disconnectWallet`: Disconnects the wallet and clears the relevant state.
    *   Listens for `accountsChanged` events from the extension to automatically update the UI when the user changes accounts.
*   **Transaction Handling:**
    *   `handleFileUpload`: Allows users to upload a transaction JSON file. It automatically detects if the file is encrypted.
    *   `parseTransactionManual`: Parses a transaction from a JSON string pasted into a text area. It also handles encrypted transactions.
    *   `decryptTransaction`: Decrypts an encrypted transaction file using a key from the constants file.
*   **Signing:**
    *   `signTransaction`: Initiates the signing process by sending a request to the Creatachain extension. It displays loading and status messages to the user.
*   **State Management:**
    *   Manages state variables for the `walletAddress`, the `unsignedTxJson`, the `parsedTx`, the resulting `signature`, and UI states like `loading` and `status`.
    *   Uses a `showSnackbar` function (passed as an argument) to display toast notifications for success and error messages.

#### Returned State and Functions:

*   **`walletAddress`** (String): The connected wallet address.
*   **`unsignedTxJson`** (String): The raw JSON string of the transaction to be signed.
*   **`parsedTx`** (Object | null): The parsed transaction object.
*   **`signature`** (Object | null): The signature object received from the extension after signing.
*   **`loading`** (Boolean): Indicates when an asynchronous operation (like connecting or signing) is in progress.
*   **`status`** (String): A message to display the current status to the user.
*   **`connectWallet`** (Function): Function to connect to the wallet.
*   **`disconnectWallet`** (Function): Function to disconnect the wallet.
*   **`handleFileUpload`** (Function): Function to handle transaction file uploads.
*   **`signTransaction`** (Function): Function to initiate the transaction signing process.


### `useMultisig.js`

This hook provides all the functionality related to creating, managing, and using multi-signature wallets. It's a comprehensive hook that handles the entire multisig lifecycle, from address generation to transaction broadcasting.

#### Key Responsibilities:

*   **Multisig Wallet Configuration:**
    *   Manages the list of `participants` (signers), including their addresses and public keys.
    *   Allows setting the `threshold` (the minimum number of signatures required).
    *   `fetchPubKeyFromChain`: Fetches the public key of a participant from the blockchain, a necessary step for creating the multisig address.
*   **Multisig Address Management:**
    *   `createMultisig`: Generates a new multi-signature address based on the provided participants and threshold.
    *   `handleExistingMultisig`: Allows a user to import an existing multisig address, fetching its details (like participants and threshold) from the chain.
*   **Transaction Workflow:**
    *   `generateTx`: Creates an unsigned transaction to send funds from the multisig wallet. It then encrypts this transaction and prompts the user to download it.
    *   `handleSignatureUpload`: Manages the process of collecting signature files from the different signers. It validates the files and stores the signatures in its state.
    *   `broadcastTx`: Assembles the final, multi-signed transaction using the collected signatures and broadcasts it to the Creata chain. It also saves a record of the transaction to local storage.
*   **State and UI Management:**
    *   Handles various loading states (`loading`, `isBroadcasting`) and status messages to provide feedback to the user.
    *   Manages the state for the recipient address, amount, unsigned transaction, and collected signatures.
*   **Local Storage Integration:**
    *   Automatically saves newly created or imported multisig wallets to the browser's local storage, associating them with the connected user's wallet address. This allows for easy access to previously used multisig wallets.

#### Returned State and Functions:

*   **`participants`** (Array): An array of objects, each representing a signer with their address, public key, and balance.
*   **`threshold`** (Number): The required number of signatures.
*   **`multisigAddr`** (String): The generated or imported multi-signature wallet address.
*   **`unsignedTx`** (Object | null): The generated unsigned transaction document.
*   **`signedTxs`** (Array): An array of signature objects collected from signers.
*   **`createMultisig`** (Function): Function to create a new multisig wallet.
*   **`generateTx`** (Function): Function to generate an unsigned transaction.
*   **`handleSignatureUpload`** (Function): Function to handle the upload of signature files.
*   **`broadcastTx`** (Function): Function to broadcast the final transaction.
*   **`handleExistingMultisig`** (Function): Function to import and load an existing multisig wallet.

## Context

### `SnackbarContext.jsx`

This file sets up a global notification system for the application using React's Context API and Material-UI's `Snackbar` component. It allows any component in the application to easily display toast notifications (snackbars) without needing to manage its state locally.

#### Key Components:

*   **`SnackbarProvider`:** This is a wrapper component that should be placed high up in the component tree (in `main.jsx`, it wraps the entire `App`). It contains the state and logic for the snackbar.
*   **`useSnackbar`:** A custom hook that provides access to the `showSnackbar` function. Components can call this hook to get a function that they can use to trigger notifications.

#### How It Works:

1.  The `SnackbarProvider` maintains the state of the snackbar (whether it's open, the message, severity, etc.).
2.  It exposes a `showSnackbar` function via the context.
3.  Any child component can call `useSnackbar()` to get access to this `showSnackbar` function.
4.  When a component calls `showSnackbar("Your message", "success")`, the context updates its state, causing the `Snackbar` component within the provider to render with the specified message and severity.

This approach provides a clean and decoupled way to handle notifications throughout the application, making the code more maintainable.

## Routing

The application's routing is managed in the `App.jsx` file using the `react-router-dom` library. The routing logic is centered around whether the user has a connected wallet.

### Conditional Rendering:

*   **If a user's wallet is connected:** The main application routes are rendered.
*   **If no wallet is connected:** The `ConnectWalletView` component is displayed, prompting the user to connect their wallet.

### Key Routes:

*   `/`: The root path. It redirects to a user's multisig dashboard (`/multisig/:address`) if one is set up, otherwise it redirects to the `/import` page.
*   `/create`: Allows users to create a new multi-signature wallet. If a user already has a multisig wallet, they are redirected to their dashboard.
*   `/import`: Allows users to import an existing multi-signature wallet.
*   `/generate-tx`: A page for generating a new transaction from a multisig wallet.
*   `/broadcast`: The page for broadcasting a signed transaction to the network.
*   `/my-wallets`: Displays a list of the user's saved multi-signature wallets.
*   `/sign`: The main page for signing an unsigned transaction document.
*   `/multisig/:address`: The dashboard for a specific multi-signature wallet, displaying its details and transaction history.

This structure ensures that users are guided through the correct workflow, from connecting their wallet to managing their multi-signature transactions.
