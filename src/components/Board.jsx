import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "/convex/_generated/api";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { UserButton } from "@clerk/clerk-react";

import Column from "./Column";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";
import CreateColumnModal from "./CreateColumnModal";
import EditColumnModal from "./EditColumnModal";
import CreateTaskModal from "./CreateTaskModal";

export default function Board({ board, theme }) {
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateColumnModalOpen, setIsCreateColumnModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState(null);
  const [activeTask, setActiveTask] = useState(null);

  const tasks =
    useQuery(api.tasks.list, board ? { boardId: board._id } : "skip") ?? [];

  const columns =
    useQuery(api.columns.list, board ? { boardId: board._id } : "skip") ?? [];

  const initializeColumns = useMutation(api.columns.initializeDefaultColumns);
  const updateTaskOrder = useMutation(api.tasks.updateOrder);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (board && columns.length === 0) {
      initializeColumns({ boardId: board._id }).catch((error) => {
        console.error("Failed to initialize columns:", error);
      });
    }
  }, [board, columns.length, initializeColumns]);

  const getTasksByColumn = (columnId) =>
    tasks.filter((task) => task.columnId === columnId);

  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find((t) => t._id === active.id);
    setActiveTask(task ?? null);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id;
    const overId = over.id;

    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    let destColumnId = overId;
    const destTask = tasks.find((t) => t._id === overId);

    if (destTask) {
      destColumnId = destTask.columnId;
    } else {
      const column = columns.find((c) => c._id === overId);
      if (column) {
        destColumnId = column._id;
      } else {
        return;
      }
    }

    if (task.columnId === destColumnId && !destTask) return;

    const destTasks = getTasksByColumn(destColumnId);

    let newOrder;
    if (destTasks.length === 0) {
      newOrder = 0;
    } else if (destTask) {
      const destIndex = destTasks.findIndex((t) => t._id === destTask._id);

      if (destIndex === 0) {
        newOrder = (destTasks[0].order ?? 0) - 1;
      } else {
        const beforeTask = destTasks[destIndex - 1];
        const afterTask = destTasks[destIndex];
        newOrder = ((beforeTask.order ?? 0) + (afterTask.order ?? 0)) / 2;
      }
    } else {
      const last = destTasks[destTasks.length - 1];
      newOrder = (last.order ?? 0) + 1;
    }

    try {
      await updateTaskOrder({
        taskId,
        newColumnId: destColumnId,
        newOrder,
      });
    } catch (error) {
      console.error("Failed to update task order:", error);
    }
  };

  if (!board) {
    return (
      <div
        className={`flex flex-1 h-full items-center justify-center transition-colors ${
          theme === "dark" ? "bg-slate-900" : "bg-slate-100"
        }`}
      >
        <div className="text-center">
          <h2
            className={`mb-2 text-2xl font-semibold transition-colors ${
              theme === "dark" ? "text-slate-100" : "text-slate-900"
            }`}
          >
            Welcome to your Kanban Board
          </h2>
          <p
            className={`transition-colors ${
              theme === "dark" ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Create or select a board to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex min-w-full flex-1 flex-col transition-colors ${
        theme === "dark" ? "bg-slate-950" : "bg-slate-50"
      }`}
    >
      <div
        className={`flex items-center justify-between border-b p-6 transition-colors ${
          theme === "dark"
            ? "bg-slate-800 border-slate-700 text-slate-100"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <h1 className="text-2xl font-bold">{board.name}</h1>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center space-x-2 rounded-full bg-purple-500 px-4 py-2 font-medium text-white transition-colors hover:bg-purple-600"
          >
            <Plus className="size-4" />
            <span>Add New Task</span>
          </button>

          <UserButton />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={tasks.map((t) => t._id)}>
            <div className="flex min-w-max items-start gap-6">
              {columns.map((col) => (
                <Column
                  key={col._id}
                  column={col}
                  tasks={getTasksByColumn(col._id)}
                  onTaskClick={setSelectedTask}
                  onEditColumn={setEditingColumn}
                  onCreateTask={() => setIsCreateModalOpen(true)}
                  theme={theme}
                />
              ))}

              <div className="w-72 shrink-0 pt-12">
                <button
                  onClick={() => setIsCreateColumnModalOpen(true)}
                  className={`flex min-h-[200px] w-full items-center justify-center space-x-2 border px-6 py-3 text-lg font-medium transition-colors ${
                    theme === "dark"
                      ? "bg-slate-900 text-slate-400 border-slate-800 hover:border-purple-500 hover:text-slate-100"
                      : "bg-slate-100 text-slate-500 border-slate-200 hover:border-purple-500 hover:text-slate-900"
                  }`}
                >
                  <Plus className="size-6" />
                  <span>New Column</span>
                </button>
              </div>
            </div>
          </SortableContext>

          <DragOverlay>
            {activeTask ? <TaskCard task={activeTask} isDragging={true} /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          theme={theme}
        />
      )}

      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        boardId={board._id}
        columns={columns}
        theme={theme}
      />

      <CreateColumnModal
        isOpen={isCreateColumnModalOpen}
        onClose={() => setIsCreateColumnModalOpen(false)}
        boardId={board._id}
        theme={theme}
      />

      {editingColumn && (
        <EditColumnModal
          column={editingColumn}
          onClose={() => setEditingColumn(null)}
          theme={theme}
        />
      )}
    </div>
  );
}