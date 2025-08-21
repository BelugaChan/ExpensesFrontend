import { Component } from "react";
import { Route, Link, Routes } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

import AddExpense from "./components/addExpense.component";
// import Tutorial from "./components/tutorial.component";
import ListExpenses from "./components/listExpense.component";

class App extends Component {
  render() {
    return (
      <div>
        <nav className="navbar navbar-expand navbar-dark bg-dark">
          <div className="navbar-nav mr-auto">
            <li className="nav-item">
              <Link to={"/expenses"} className="nav-link">
                Expenses
              </Link>
            </li>
            <li className="nav-item">
              <Link to={"/add"} className="nav-link">
                Add
              </Link>
            </li>
          </div>
        </nav>

        <div className="container mt-3">
           <Routes>
            <Route path="/" element={<ListExpenses />} />
            <Route path="/expenses" element={<ListExpenses />} />
            <Route path="/add" element={<AddExpense />} />
          </Routes>
        </div>
      </div>
    );
  }
}

export default App;
