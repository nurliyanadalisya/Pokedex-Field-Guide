import React from "react";
import { BrowserRouter } from "react-router";
import App from "./src/App.jsx";
import "./src/style.css";


export default function Root() {
    return React.createElement(BrowserRouter, null, React.createElement(App));
}