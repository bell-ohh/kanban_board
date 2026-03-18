import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import React from "react";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Edit, Trash2, MoreHorizontal } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import TaskCard from "./TaskCard";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import { Button } from "./ui/button";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

import { toast } from "sonner";

export default function Column({
  column,
  count,
  tasks,
  onTaskClick,
  onEditColumn,
  theme,
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deleteColumn = useMutation(api.columns.remove);

  const { setNodeRef } = useDroppable({
    id: column._id,
  });

  const handleDeleteColumn = async () => {
    await deleteColumn({ id: column._id });
    setShowDeleteConfirm(false);
    toast.success("Column deleted");
  };

  return (
    <div
      className={`w-72 shrink-0 rounded-lg p-3 border ${theme === "dark"
          ? "bg-slate-950 border-slate-800"
          : "bg-white border-slate-200"
        }`}
    >
      <div className="flex items-center justify-between mb-6 group">
        <div className="flex items-center space-x-3">
          <div
            className="size-4 rounded-full"
            style={{ backgroundColor: column.color }}
          />
          <h3
            className={`text-xs font-semibold uppercase tracking-wider ${theme === "dark" ? "text-slate-400" : "text-slate-700"
              }`}
          >
            {column.name} ({count})
          </h3>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className={`rounded-md shadow-lg ${theme === "dark"
                ? "bg-slate-900 border-slate-800 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
              }`}
          >
            <DropdownMenuItem
              onClick={() => onEditColumn(column)}
              className="cursor-pointer"
            >
              <Edit className="mr-2 size-3" />
              Edit
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
              <DialogTrigger asChild>
                <DropdownMenuItem
                  className={`cursor-pointer ${theme === "dark"
                      ? "text-red-400 hover:bg-red-900"
                      : "text-red-600 hover:bg-red-100"
                    }`}
                >
                  <Trash2 className="mr-2 size-3" />
                  Delete
                </DropdownMenuItem>
              </DialogTrigger>

              <DialogContent
                className={`max-w-md border ${theme === "dark"
                    ? "bg-slate-950 border-slate-800 text-slate-100"
                    : "bg-white border-slate-200 text-slate-900"
                  }`}
              >
                <DialogHeader>
                  <DialogTitle>Delete Column</DialogTitle>

                  <DialogDescription
                    className={
                      theme === "dark" ? "text-slate-400" : "text-slate-600"
                    }
                  >
                    This column will no longer appear in this board. Continue?
                  </DialogDescription>
                </DialogHeader>

                <DialogFooter>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={handleDeleteColumn}
                      className="bg-red-500 text-white hover:bg-red-600"
                    >
                      Yes
                    </Button>

                    <DialogClose asChild>
                      <Button size="sm" variant="secondary">
                        No
                      </Button>
                    </DialogClose>
                  </div>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div
        ref={setNodeRef}
        className={`space-y-4 min-h-[200px] rounded-lg ${theme === "dark" ? "bg-slate-900" : "bg-slate-200"
          }`}
      >
        <SortableContext
          items={tasks.map((t) => t._id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onClick={() => onTaskClick(task)}
              theme={theme}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}