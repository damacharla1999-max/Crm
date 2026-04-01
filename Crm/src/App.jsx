import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CircularProgress, ThemeProvider, createTheme } from "@mui/material";
import { CRMProvider } from "./context/CRMContext";
import NotificationCenter from "./components/NotificationCenter";
import "./accessibility-fix.css";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const KanbanBoard = lazy(() => import("./pages/KanbanBoard"));
const Calendar = lazy(() => import("./pages/Calendar"));

const theme = createTheme({
  components: {
    MuiDialog: {
      defaultProps: {
        disableAutoFocus: true,
        disableEnforceFocus: true,
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CRMProvider>
        <BrowserRouter>
          <NotificationCenter />
          <Suspense fallback={<CircularProgress />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/kanban" element={<KanbanBoard />} />
              <Route path="/calendar" element={<Calendar />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </CRMProvider>
    </ThemeProvider>
  );
}

export default App;