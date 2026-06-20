import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createTask } from "../services/taskService";

function AddTask() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    dueDate: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Validate form before submitting
  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Task title is required.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
    } else if (formData.description.trim().length < 20) {
      newErrors.description = `Description must be at least 20 characters. (${formData.description.trim().length}/20)`;
    }

    return newErrors;
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setSubmitting(true);
      await createTask(formData);
      setSuccessMsg("Task created successfully! Redirecting...");

      // Redirect to dashboard after 1.5s
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      setErrors({ api: "Failed to create task. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📝 Add Semester Task</h1>
        <p className="subtitle">Organize your deadlines and study targets!</p>
      </div>

      <div className="form-wrapper">
        {successMsg && <div className="success-msg">{successMsg}</div>}
        {errors.api && <div className="error-msg">{errors.api}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {/* Task Title */}
          <div className="form-group">
            <label htmlFor="title">
              Task Title <span className="required">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. CS101 Lab Assignment or Chemistry Lab Report"
              className={errors.title ? "input-error" : ""}
            />
            {errors.title && (
              <span className="field-error">{errors.title}</span>
            )}
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Provide details about the assignment, grading criteria, or study resources (minimum 20 characters...)"
              rows={4}
              className={errors.description ? "input-error" : ""}
            />
            <span className="char-count">
              {formData.description.length} characters
            </span>
            {errors.description && (
              <span className="field-error">{errors.description}</span>
            )}
          </div>

          {/* Status, Priority & Due Date flex row */}
          <div className="form-row">
            {/* Status */}
            <div className="form-group flex-1">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Priority */}
            <div className="form-group flex-1">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* Due Date */}
            <div className="form-group flex-1">
              <label htmlFor="dueDate">Due Date</label>
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Adding Task..." : "Add to Schedule 📚"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddTask;
