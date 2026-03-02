import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useNavigate } from "react-router-dom";

const getPriorityClass = (priority) => {
  switch(priority) {
    case 'High': return 'bg-[#FFCDCF] text-[#BD0108]';
    case 'Medium': return 'bg-[#FFEAD2] text-[#FF6200]';
    case 'Low': return 'bg-[#EFEFEF] text-[#757373]';
    default: return 'bg-gray-400 text-white';
  }
};

// komponen card issue
export default function TaskCard({ task, dragDisabled }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: String(task.id), disabled: dragDisabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isReopened = !!task.reopenedAt;

  // navigate to detail suite
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(null);
  const dropdownRef = useRef(null);
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setMenuOpen(null);
      }
    }

    if (menuOpen !== null) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  return (
    // card issue
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...(dragDisabled ? {} : listeners)}
      className={`bg-white rounded-lg p-4 mb-3 border border-gray-200 hover:shadow-md transition-all ${
        dragDisabled ? "cursor-default" : "cursor-grab active:cursor-grabbing"
      } ${isDragging ? "opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded text-sm font-semibold uppercase ${getPriorityClass(task.priority)}`}>
            {task.priority}
          </span>
          {(isReopened || task.relatedTaskId) && (
            <span
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-yellow-100 text-yellow-700 text-[10px] font-semibold"
              title={
                isReopened
                  ? `Reopened at ${new Date(task.reopenedAt).toLocaleString("id-ID")}`
                  : ""
              }
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v6h6M20 20v-6h-6M5 9a7 7 0 0111-3l4 4M19 15a7 7 0 01-11 3l-4-4"
                />
              </svg>

              {task.relatedTaskId
                ? `Reopened · from ${task.relatedTaskId}`
                : "Reopened"}
            </span>
          )}

        </div>

        <div
          ref={dropdownRef}
          className="relative flex items-center gap-1 text-gray-400"
        >
          <button
            onClick={() => setMenuOpen(task.id)}
            className="p-1 hover:text-gray-600"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>

          {menuOpen === task.id && (
            <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg z-50">
              <button
                onClick={() => {
                  navigate("/detail-suites", {
                    state: { testCaseId: task.testSpecId },
                  });
                  setMenuOpen(null);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-200"
              >
              <span className='text-black'>View Detail Suite</span>
              </button>
            </div>
          )}
        </div>
      </div>
        {task.task_code && (
        <span className="inline-block text-xs font-medium px-2 py-1 rounded bg-gray-100 text-gray-700 mb-2 truncate max-w-full">
          {task.task_code}
        </span>
        )}
      <h6 className="font-semibold mb-2">{task.title}</h6>
      <p className="text-sm font-medium text-gray-600 mb-3 break-words whitespace-pre-wrap">{task.notes}</p>
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <i className="fa-regular fa-user"></i>
          {task.assignDev?.username}
        </span>
        <span className="flex items-center gap-1">
          <i className="fa-regular fa-file"></i>
          {task.suiteName}
        </span>
      </div>
    </div>
  );
}

// Drag Overlay (dipindah ke sini biar “satu” dengan TaskCard)
export function TaskDragOverlay({ activeTask }) {
  const isReopened = !!activeTask?.reopenedAt;

  return (
    <>
      {activeTask ? (
        <div className="bg-white rounded-lg p-4 mb-3 border border-gray-200 shadow-2xl rotate-2 scale-105">
          <div className="flex items-start justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded text-sm font-semibold uppercase ${getPriorityClass(activeTask.priority)}`}
              >
                {activeTask.priority}
              </span>

              {(isReopened || activeTask.relatedTaskId) && (
                <span
                  className="flex items-center gap-1 px-2 py-1 rounded-md bg-yellow-100 text-yellow-700 text-[10px] font-semibold"
                  title={
                    isReopened
                      ? `Reopened at ${new Date(activeTask.reopenedAt).toLocaleString("id-ID")}`
                      : ""
                  }
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v6h6M20 20v-6h-6M5 9a7 7 0 0111-3l4 4M19 15a7 7 0 01-11 3l-4-4"
                    />
                  </svg>

                  {activeTask.relatedTaskId
                    ? `Reopened · from ${activeTask.relatedTaskId}`
                    : "Reopened"}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 text-gray-400">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </div>
          </div>

          {activeTask.task_code && (
            <span className="inline-block text-xs font-medium px-2 py-1 rounded bg-gray-100 text-gray-700 mb-2 truncate max-w-full">
              {activeTask.task_code}
            </span>
          )}

          <h6 className="font-semibold mb-2">{activeTask.title}</h6>

          <p className="text-sm font-medium text-gray-600 mb-3 break-words whitespace-pre-wrap">
            {activeTask.notes}
          </p>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <i className="fa-regular fa-user"></i>
              {activeTask.assignDev?.username}
            </span>
            <span className="flex items-center gap-1">
              <i className="fa-regular fa-file"></i>
              {activeTask.suiteName}
            </span>
          </div>
        </div>
      ) : null}
    </>
  );
}