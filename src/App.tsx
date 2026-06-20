import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { CaseSelection } from "@/pages/CaseSelection";
import { GameBoard } from "@/pages/GameBoard";
import { ReviewPage } from "@/pages/ReviewPage";
import { TeamResultPage } from "@/pages/TeamResultPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<CaseSelection />} />
        <Route path="/game/:caseId" element={<GameBoard />} />
        <Route path="/review/:caseId" element={<ReviewPage />} />
        <Route path="/team-result" element={<TeamResultPage />} />
      </Routes>
    </Router>
  );
}
