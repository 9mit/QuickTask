import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';


import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="bg-dark-400">
                    <Routes>
                        {/* Public routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Protected routes */}
                        <Route
                            path="/dashboard"
                            element={
                                <PrivateRoute>
                                    <Layout>
                                        <Dashboard />
                                    </Layout>
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/tasks"
                            element={
                                <PrivateRoute>
                                    <Layout>
                                        <Tasks />
                                    </Layout>
                                </PrivateRoute>
                            }
                        />

                        {/* Redirect root to dashboard */}
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />

                        {/* 404 fallback */}
                        <Route
                            path="*"
                            element={
                                <div className="min-h-screen flex items-center justify-center bg-dark-400">
                                    <div className="text-center">
                                        <h1 className="text-6xl font-bold text-gradient mb-4">404</h1>
                                        <p className="text-gray-400 mb-6">Page not found</p>
                                        <a href="/dashboard" className="btn-primary">
                                            Go to Dashboard
                                        </a>
                                    </div>
                                </div>
                            }
                        />
                    </Routes>
                </div>

                {/* Toast notifications */}
                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop
                    closeOnClick
                    rtl={false}
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                    theme="dark"
                />
            </AuthProvider>
        </Router>
    );
}

export default App;
