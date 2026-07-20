import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import ReviewsPage from './pages/ReviewsPage';



export default function App(){
    return (
        <Routes>
            <Route path="/" element={<AuthPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="*" element={<Navigate to="/reviews" replace />} />
        </Routes>
    )
}
