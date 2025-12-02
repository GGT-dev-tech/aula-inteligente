import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import StudentDashboard from "./pages/studentdashboard";
import LessonView from "./pages/LessonView";          
import Login from "./pages/Login";                     
import ProfessorDashboard from "./pages/ProfessorDashboard";

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/professor" element={<ProfessorDashboard />} />
          {/* A ROTA QUE ESTAVA FALTANDO */}
          <Route path="/lesson/:id" element={<LessonView />} />

          {/* outras rotas que você tiver */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;