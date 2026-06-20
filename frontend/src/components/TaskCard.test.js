import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import TaskCard from "./TaskCard";

const mockTask = {
  _id: "1",
  title: "Test Task Name",
  description: "This is a detailed description of the test task, at least 20 chars long.",
  status: "Pending",
  priority: "High",
  createdAt: "2026-06-20T10:00:00.000Z",
};

describe("TaskCard Component", () => {
  it("should render task title, description, and badges", () => {
    render(<TaskCard task={mockTask} onComplete={jest.fn()} onDelete={jest.fn()} />);

    expect(screen.getByText("Test Task Name")).toBeInTheDocument();
    expect(screen.getByText(mockTask.description)).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  it("should call onComplete when complete button is clicked", () => {
    const handleComplete = jest.fn();
    render(<TaskCard task={mockTask} onComplete={handleComplete} onDelete={jest.fn()} />);

    const completeBtn = screen.getByText(/Complete/i);
    fireEvent.click(completeBtn);

    expect(handleComplete).toHaveBeenCalledTimes(1);
    expect(handleComplete).toHaveBeenCalledWith("1");
  });

  it("should call onDelete when delete button is clicked", () => {
    const handleDelete = jest.fn();
    render(<TaskCard task={mockTask} onComplete={jest.fn()} onDelete={handleDelete} />);

    const deleteBtn = screen.getByText(/Delete/i);
    fireEvent.click(deleteBtn);

    expect(handleDelete).toHaveBeenCalledTimes(1);
    expect(handleDelete).toHaveBeenCalledWith("1");
  });

  it("should hide complete button when task status is Completed", () => {
    const completedTask = { ...mockTask, status: "Completed" };
    render(<TaskCard task={completedTask} onComplete={jest.fn()} onDelete={jest.fn()} />);

    expect(screen.queryByText(/Complete/i)).toBeNull();
  });
});
