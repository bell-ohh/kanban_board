import { useUser } from "@clerk/clerk-react";
import { api } from "/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import Board from "./Board";
import CreateBoardModal from "./CreateBoardModal";
import Sidebar from "./Sidebar";

export default function AuthenticatedApp() {
  const [currentBoard, setCurrentBoard] = useState(null);

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("kanban-theme");
    return saved || "dark";
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isCreateBoardModalOpen, setIsCreateBoardModalOpen] = useState(false);


  const [userId, setUserId] = useState(null);

  const { user } = useUser();
  const createUser = useMutation(api.users.create);

  useEffect(() => {
    if (!user) return;

    createUser({
      clerkId: user.id,
      email: user.emailAddresses[0]?.emailAddress || "",
      name: user.fullName || user.firstName || "User",
    })
      .then((id) => setUserId(id))
      .catch(() => {});
  }, [user, createUser]);


  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("kanban-theme", theme);
  }, [theme]);


  useEffect(() => {
    const handleResize = () => {
      setSidebarCollapsed(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const initializeColumns = useMutation(api.columns.initializeDefaultColumns);

  useEffect(() => {
    if (currentBoard) {
      initializeColumns({ boardId: currentBoard._id }).catch(() => {});
    }
  }, [currentBoard, initializeColumns]);

  const handleBoardSelect = (board) => setCurrentBoard(board);

  const handleCreateBoard = () => setIsCreateBoardModalOpen(true);

  const handleBoardCreated = (board) => setCurrentBoard(board);

  const handleThemeToggle = () => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  };

  const handleToggleCollapse = () => {
    setSidebarCollapsed((c) => !c);
  };

  return (
    <div className="h-screen overflow-auto flex">
      <Sidebar
        userId={userId}                
        currentBoard={currentBoard}
        onBoardSelect={handleBoardSelect}
        onCreateBoard={handleCreateBoard}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      <div
        className={`flex-1 transition-all duration-300 ${
          sidebarCollapsed ? "" : "ml-72"
        }`}
      >
        <Board board={currentBoard} theme={theme} />
      </div>

      <CreateBoardModal
  isOpen={isCreateBoardModalOpen}
  onClose={() => setIsCreateBoardModalOpen(false)}
  onBoardCreated={handleBoardCreated}
  theme={theme} />

    </div>
  );
}
