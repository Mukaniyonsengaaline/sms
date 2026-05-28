import React, { useState, useEffect } from "react";
import axios from "axios";

const StockOut = () => {
  const [stockOutData, setStockOutData] = useState([]);
  const [newStockOut, setNewStockOut] = useState({
    stockout_quantity: "", stockout_date: "", sparepart_id: "", stockout_unit_price: "", stock_total_price: ""
  });

  useEffect(() => {
    axios.get("http://localhost:5000/stockout", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((response) => setStockOutData(response.data))
      .catch((error) => console.error("Error fetching stock-out data:", error));
  }, []);

  const handleChange = (e) => setNewStockOut({ ...newStockOut, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post("http://localhost:5000/stockout", newStockOut, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(() => {
        alert("Stock-out record added!");
        setNewStockOut({ stockout_quantity: "", stockout_date: "", sparepart_id: "", stockout_unit_price: "", stock_total_price: "" });
      })
      .catch((error) => console.error("Error adding stock-out:", error));
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4">
        <h2 className="text-center mb-4">Stock Out Records</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input type="number" className="form-control" name="stockout_quantity" placeholder="Quantity" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="date" className="form-control" name="stockout_date" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="number" className="form-control" name="sparepart_id" placeholder="Spare Part ID" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="number" className="form-control" name="stockout_unit_price" placeholder="Unit Price" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="number" className="form-control" name="stock_total_price" placeholder="Total Price" onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-danger w-100">Add Stock</button>
        </form>

        <ul className="list-group mt-3">
          {stockOutData.map((stock) => (
            <li key={stock.id} className="list-group-item d-flex justify-content-between align-items-center">
              {stock.stockout_date} - {stock.stockout_quantity} units (SparePart ID: {stock.sparepart_id}) - Total Price: ${stock.stock_total_price}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default StockOut;
