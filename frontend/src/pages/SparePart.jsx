import React, { useState, useEffect } from "react";
import axios from "axios";

const SparePart = () => {
  const [spareParts, setSpareParts] = useState([]);
  const [newSparePart, setNewSparePart] = useState({ category: "", quantity: "", unit_price: "", total_price: "" });
  const [editSparePart, setEditSparePart] = useState(null);

  // ✅ Fetch spare parts from the backend
  useEffect(() => {
    axios.get("http://localhost:5000/sparepart", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((response) => setSpareParts(response.data))
      .catch((error) => console.error("Error fetching spare parts:", error));
  }, []);

  // ✅ Handle input changes for adding new spare parts
  const handleChange = (e) => setNewSparePart({ ...newSparePart, [e.target.name]: e.target.value });

  // ✅ Handle input changes for editing spare parts
  const handleEditChange = (e) => setEditSparePart({ ...editSparePart, [e.target.name]: e.target.value });

  // ✅ Handle form submission for adding spare parts
  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post("http://localhost:5000/sparepart", newSparePart, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(() => {
        alert("Spare part added!");
        setNewSparePart({ category: "", quantity: "", unit_price: "", total_price: "" });
      })
      .catch((error) => console.error("Error adding spare part:", error));
  };

  // ✅ Handle delete functionality
  const handleDelete = (id) => {
    axios.delete(`http://localhost:5000/sparepart/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(() => {
        alert("Spare part deleted!");
        setSpareParts(spareParts.filter((part) => part.id !== id));
      })
      .catch((error) => console.error("Error deleting spare part:", error));
  };

  // ✅ Handle edit functionality
  const handleEdit = (part) => {
    setEditSparePart({ ...part }); // ✅ Ensure all fields are filled in edit mode
  };

  // ✅ Handle update functionality
  const handleUpdate = () => {
    axios.put(`http://localhost:5000/sparepart/${editSparePart.id}`, editSparePart, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(() => {
        alert("Spare part updated!");
        setEditSparePart(null);
      })
      .catch((error) => console.error("Error updating spare part:", error));
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4">
        <h2 className="text-center mb-4">Spare Parts Inventory</h2>
        
        {/* ✅ Add Spare Part Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input type="text" className="form-control" name="category" placeholder="Category" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="number" className="form-control" name="quantity" placeholder="Quantity" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="number" className="form-control" name="unit_price" placeholder="Unit Price" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <input type="number" className="form-control" name="total_price" placeholder="Total Price" onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary w-100">Add Spare Part</button>
        </form>

        {/* ✅ Bootstrap Table for Displaying Spare Parts */}
        <table className="table table-striped table-hover mt-3">
          <thead className="table-dark">
            <tr>
              <th>Category</th>
              <th>Quantity</th>
              <th>Unit Price ($)</th>
              <th>Total Price ($)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {spareParts.map((part) => (
              <tr key={part.id}>
                <td>{part.category}</td>
                <td>{part.quantity}</td>
                <td>${part.unit_price}</td>
                <td>${part.total_price}</td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => handleEdit(part)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(part.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ✅ Edit Form */}
        {editSparePart && (
          <div className="card mt-3 p-3">
            <h4>Edit Spare Part</h4>
            <div className="mb-3">
              <input type="text" className="form-control" name="category" value={editSparePart.category} onChange={handleEditChange} required />
            </div>
            <div className="mb-3">
              <input type="number" className="form-control" name="quantity" value={editSparePart.quantity} onChange={handleEditChange} required />
            </div>
            <div className="mb-3">
              <input type="number" className="form-control" name="unit_price" value={editSparePart.unit_price} onChange={handleEditChange} required />
            </div>
            <div className="mb-3">
              <input type="number" className="form-control" name="total_price" value={editSparePart.total_price} onChange={handleEditChange} required />
            </div>
            <button className="btn btn-success" onClick={handleUpdate}>Update Spare Part</button>
            <button className="btn btn-secondary ms-2" onClick={() => setEditSparePart(null)}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SparePart;
