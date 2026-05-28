import React, { useState, useEffect } from "react";
import axios from "axios";

const StockIn = () => {
  const [stockInData, setStockInData] = useState([]);
  const [newStockIn, setNewStockIn] = useState({ stockin_quantity: "", stockin_date: "", sparepart_id: "" });
  const [editStockIn, setEditStockIn] = useState(null);

  // ✅ Fetch stock-in records from backend
  useEffect(() => {
    axios.get("http://localhost:5000/stockin", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((response) => setStockInData(response.data))
      .catch((error) => console.error("Error fetching stock-in data:", error));
  }, []);

  // ✅ Handle input changes
  const handleChange = (e) => setNewStockIn({ ...newStockIn, [e.target.name]: e.target.value });

  // ✅ Handle edit input changes
  const handleEditChange = (e) => setEditStockIn({ ...editStockIn, [e.target.name]: e.target.value });

  // ✅ Handle adding stock-in records
  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post("http://localhost:5000/stockin", newStockIn, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(() => {
        alert("Stock-in record added!");
        setNewStockIn({ stockin_quantity: "", stockin_date: "", sparepart_id: "" });
      })
      .catch((error) => console.error("Error adding stock-in:", error));
  };

  // ✅ Handle deleting stock-in record
  const handleDelete = (id) => {
    axios.delete(`http://localhost:5000/stockin/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(() => {
        alert("Stock-in record deleted!");
        setStockInData(stockInData.filter((stock) => stock.id !== id));
      })
      .catch((error) => console.error("Error deleting stock-in:", error));
  };

  // ✅ Handle editing stock-in record
  const handleEdit = (stock) => {
    setEditStockIn({ ...stock });
  };

  // ✅ Handle updating stock-in record
  const handleUpdate = () => {
    axios.put(`http://localhost:5000/stockin/${editStockIn.id}`, editStockIn, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(() => {
        alert("Stock-in record updated!");
        setEditStockIn(null);
      })
      .catch((error) => console.error("Error updating stock-in:", error));
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4">
        <h2 className="text-center mb-4">Stock In Records</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input type="number" className="form-control" name="stockin_quantity" placeholder="Quantity" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="date" className="form-control" name="stockin_date" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="number" className="form-control" name="sparepart_id" placeholder="Spare Part ID" onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary w-100">Add Stock</button>
        </form>

        <table className="table table-striped table-hover mt-3">
          <thead className="table-dark">
            <tr>
              <th>Quantity</th>
              <th>Date</th>
              <th>SparePart ID</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {stockInData.map((stock) => (
              <tr key={stock.id}>
                <td>{stock.stockin_quantity}</td>
                <td>{stock.stockin_date}</td>
                <td>{stock.sparepart_id}</td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => handleEdit(stock)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(stock.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockIn;
