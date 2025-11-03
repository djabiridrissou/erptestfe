import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./redux/store.ts";
import { DarkModeProvider } from "./context/DarkModeProvider.jsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <DarkModeProvider>
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>
    </BrowserRouter>
  </DarkModeProvider>
); 



//  Employer SSF Contributions RATE (13)
//  Employee SSF Contributions RATE (5.5)
//
//  Tier 1 ssf (employer) : 13.5
//  Tier 2 ssf (employee) : 5