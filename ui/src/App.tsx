import { Routes, Route } from 'react-router-dom';
import { ROUTES } from './routes/routes.config';
import { LoginPage, RegisterPage } from './features/auth';
import Home from './pages/Home';
import About from './pages/About';

function App() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path={ROUTES.PUBLIC.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.PUBLIC.REGISTER} element={<RegisterPage />} />

            {/* Protected routes (TODO: wrap with AuthGuard) */}
            <Route path={ROUTES.HOME} element={<Home />} />
            <Route path="/about" element={<About />} />
        </Routes>
    );
}

export default App;
