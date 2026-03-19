import React, { useState, useEffect, useMemo, createContext, useContext, useRef } from 'react';
import { collection, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth } from './services/firebase';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, Polyline } from '@react-google-maps/api';
import {
    Moon,
    Sun,
    LogOut,
    AlertTriangle,
    Trash2,
    Battery,
    MapPin,
    Clock,
    Route,
    Activity
} from 'lucide-react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

// Context para manejar el tema claro/oscuro
const ThemeContext = createContext();

export default function App() {
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        // Preferimos modo oscuro por defecto para "panel administrativo profesional"
        if (savedTheme === 'dark' || !savedTheme) {
            setIsDarkMode(true);
            document.body.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark');
        }
    }, []);

    const toggleTheme = () => {
        setIsDarkMode(prev => {
            const newTheme = !prev;
            if (newTheme) {
                document.body.classList.add('dark');
                localStorage.setItem('theme', 'dark');
            } else {
                document.body.classList.remove('dark');
                localStorage.setItem('theme', 'light');
            }
            return newTheme;
        });
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
            <MainApp />
        </ThemeContext.Provider>
    );
}

function MainApp() {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [loadingApp, setLoadingApp] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                try {
                    const userDoc = await getDoc(doc(db, "usuarios", currentUser.email));
                    if (userDoc.exists()) {
                        setRole(userDoc.data().rol);
                    } else {
                        console.error("Documento de usuario no encontrado, asignando operador.");
                        setRole("operador");
                    }
                    setUser(currentUser);
                } catch (err) {
                    console.error("Error obteniendo rol:", err);
                    setUser(currentUser);
                    setRole("operador");
                }
            } else {
                setUser(null);
                setRole(null);
            }
            setLoadingApp(false);
        });

        return () => unsubscribe();
    }, []);

    if (loadingApp) {
        return (
            <div className="flex-center full-screen">
                <div className="loader"></div>
                <h2 className="loading-text mt-4">Cargando SmartWaste Dashboard...</h2>
            </div>
        );
    }

    return (
        <div className="app-main">
            {!user ? <Login /> : <Dashboard user={user} role={role} />}
        </div>
    );
}

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            setError('Credenciales incorrectas o error de conexión.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper relative overflow-hidden">
            {/* Background Decorators */}
            <div className="blob bg-green-500 top-[-10%] left-[-10%] opacity-20"></div>
            <div className="blob bg-blue-500 bottom-[-10%] right-[-10%] opacity-20"></div>

            <div className="login-card glass mx-auto z-10 w-full max-w-md p-8 rounded-2xl shadow-xl">
                <div className="flex-col-center mb-6">
                    <div className="h-16 w-16 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex-center shadow-lg mb-4">
                        <Trash2 size={32} color="white" />
                    </div>
                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400">
                        SmartWaste
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Gestión Integral de Residuos Sólidos</p>
                </div>

                {error && (
                    <div className="alert-error mb-4 rounded-lg p-3 text-sm flex items-center gap-2">
                        <AlertTriangle size={16} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="flex flex-col gap-5">
                    <div className="input-group">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Correo Electrónico</label>
                        <input
                            type="email"
                            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 dark:bg-dark-input dark:border-gray-700 dark:text-white dark:focus:ring-green-800 transition px-4 py-2"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            placeholder="admin@smartwaste.pe"
                        />
                    </div>
                    <div className="input-group">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Contraseña</label>
                        <input
                            type="password"
                            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 dark:bg-dark-input dark:border-gray-700 dark:text-white dark:focus:ring-green-800 transition px-4 py-2"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 mt-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                        disabled={loading}
                    >
                        {loading ? 'Verificando...' : 'Iniciar Sesión'}
                    </button>
                </form>
            </div>
        </div>
    );
}

function Dashboard({ user, role }) {
    const { isDarkMode, toggleTheme } = useContext(ThemeContext);
    const [contenedores, setContenedores] = useState([]);
    const [historyAvg, setHistoryAvg] = useState([]);
    const [activeTab, setActiveTab] = useState('resumen');

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "contenedores"), (snapshot) => {
            const data = [];
            let totalLevel = 0;
            snapshot.forEach(doc => {
                const item = { id: doc.id, ...doc.data() };
                data.push(item);
                totalLevel += (item.nivel || 0);
            });

            // Ordenar por ID para mantener consistencia visual
            data.sort((a, b) => a.id.localeCompare(b.id));
            setContenedores(data);

            if (data.length > 0) {
                const avg = totalLevel / data.length;
                setHistoryAvg(prev => {
                    const nowStr = new Date().toLocaleTimeString();
                    // Solo actualiza si cambia significativamente o ha pasado tiempo para la demo
                    const newAvg = [...prev, { time: nowStr, avg }];
                    if (newAvg.length > 20) newAvg.shift(); // Mantener 20 puntos máximo en memoria
                    return newAvg;
                });
            }
        }, (error) => {
            console.error("Error en real-time listener:", error);
        });

        return () => unsubscribe();
    }, []);

    const handleLogout = async () => {
        await signOut(auth);
    };

    const hasCritical = contenedores.some(c => c.nivel >= 85);

    return (
        <div className="flex h-screen w-full bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text overflow-hidden transition-colors duration-300">

            {/* Sidebar Desktop */}
            <aside className="w-72 bg-white dark:bg-dark-card shadow-xl flex flex-col transition-colors duration-300 z-20">
                <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center gap-4">
                    <div className="h-10 w-10 flex-shrink-0 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex-center shadow-md">
                        <Trash2 size={24} color="white" />
                    </div>
                    <div>
                        <h1 className="font-bold text-xl leading-tight">SmartWaste</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400">J.L. Bustamante y Rivero</p>
                    </div>
                </div>

                <div className="p-6">
                    <div className="bg-gray-50 dark:bg-dark-input rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Usuario Actual</p>
                        <p className="font-medium text-sm truncate" title={user.email}>{user.email}</p>
                        <span className={`inline-block mt-2 px-2 py-1 text-xs font-bold rounded uppercase tracking-wide
              ${role === 'admin' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300' : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'}`}>
                            Rol: {role}
                        </span>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                    <button
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium ${activeTab === 'resumen' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 shadow-sm' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300'}`}
                        onClick={() => setActiveTab('resumen')}
                    >
                        <Activity size={20} />
                        Dashboard
                    </button>
                    <button
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium ${activeTab === 'mapa' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 shadow-sm' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300'}`}
                        onClick={() => setActiveTab('mapa')}
                    >
                        <MapPin size={20} />
                        Mapa en Vivo
                    </button>

                    {role === 'admin' && (
                        <button
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium ${activeTab === 'rutas' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 shadow-sm' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300'}`}
                            onClick={() => setActiveTab('rutas')}
                        >
                            <Route size={20} />
                            Rutas Óptimas
                        </button>
                    )}
                </nav>

                <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
                    <button
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                        onClick={toggleTheme}
                    >
                        {isDarkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-blue-500" />}
                        {isDarkMode ? 'Modo Claro' : 'Modo Oscuro'}
                    </button>
                    <button
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
                        onClick={handleLogout}
                    >
                        <LogOut size={20} />
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
                {hasCritical && (
                    <div className="bg-red-500 text-white shrink-0 px-6 py-3 shadow-lg flex items-center justify-center gap-3 z-30 animate-pulse-slow">
                        <AlertTriangle className="animate-bounce" size={20} />
                        <span className="font-bold tracking-wide">ALERTA: Contenedores críticos (≥85%) requieren atención inmediata.</span>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth z-10">
                    {activeTab === 'resumen' && <ResumenView contenedores={contenedores} historyAvg={historyAvg} />}
                    {activeTab === 'mapa' && <MapaView contenedores={contenedores} />}
                    {activeTab === 'rutas' && role === 'admin' && <RutasView contenedores={contenedores} />}
                </div>
            </main>
        </div>
    );
}

function ResumenView({ contenedores, historyAvg }) {
    const { isDarkMode } = useContext(ThemeContext);

    const stats = useMemo(() => {
        let warning = 0;
        let critical = 0;
        let totalLevel = 0;

        contenedores.forEach(c => {
            if (c.nivel >= 85) critical++;
            else if (c.nivel >= 70) warning++;
            totalLevel += c.nivel;
        });

        const average = contenedores.length ? (totalLevel / contenedores.length).toFixed(1) : 0;

        return { total: contenedores.length, warning, critical, average };
    }, [contenedores]);

    const chartColors = {
        text: isDarkMode ? '#cbd5e1' : '#475569',
        grid: isDarkMode ? '#334155' : '#e2e8f0',
    };

    const barData = {
        labels: contenedores.map(c => `Cont. ${c.id.substring(0, 4)}`),
        datasets: [{
            label: 'Nivel (%)',
            data: contenedores.map(c => c.nivel),
            backgroundColor: contenedores.map(c => {
                if (c.nivel >= 85) return 'rgba(239, 68, 68, 0.9)';
                if (c.nivel >= 70) return 'rgba(249, 115, 22, 0.9)';
                return 'rgba(34, 197, 94, 0.9)';
            }),
            borderRadius: 6,
            borderSkipped: false
        }]
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Nivel Actual por Contenedor (%)', color: chartColors.text, font: { size: 16, weight: 'bold' } }
        },
        scales: {
            y: { beginAtZero: true, max: 100, ticks: { color: chartColors.text }, grid: { color: chartColors.grid } },
            x: { ticks: { color: chartColors.text }, grid: { display: false } }
        },
        animation: { duration: 500 }
    };

    const lineData = {
        labels: historyAvg.map(h => h.time),
        datasets: [{
            label: 'Nivel Promedio Global (%)',
            data: historyAvg.map(h => h.avg),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#2563eb',
            pointBorderColor: '#ffffff',
            pointRadius: 4,
            pointHoverRadius: 6
        }]
    };

    const lineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Promedio General en Tiempo Real', color: chartColors.text, font: { size: 16, weight: 'bold' } }
        },
        scales: {
            y: { beginAtZero: true, max: 100, ticks: { color: chartColors.text }, grid: { color: chartColors.grid } },
            x: { ticks: { color: chartColors.text, maxTicksLimit: 8 }, grid: { display: false } }
        },
        animation: { duration: 0 } // Desactiva animación en tiempo real para q no parpadee
    };

    return (
        <div className="animation-fade-in w-full max-w-7xl mx-auto space-y-8">
            <header className="mb-6">
                <h2 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">Panel Principal</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1 text-lg">Monitoreo IoT en vivo de residuos sólidos urbanos.</p>
            </header>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Contenedores" value={stats.total} icon={<Trash2 size={24} />} color="blue" />
                <StatCard title="Advertencia (70-84%)" value={stats.warning} icon={<AlertTriangle size={24} />} color="orange" />
                <StatCard title="Críticos (≥85%)" value={stats.critical} icon={<AlertTriangle size={24} />} color="red" />
                <StatCard title="Nivel Promedio" value={`${stats.average}%`} icon={<Activity size={24} />} color="green" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-4 rounded-2xl shadow-lg h-96 flex flex-col">
                    <Bar data={barData} options={barOptions} />
                </div>
                <div className="glass-card p-4 rounded-2xl shadow-lg h-96 flex flex-col">
                    <Line data={lineData} options={lineOptions} />
                </div>
            </div>

            {/* List */}
            <div className="mt-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <MapPin className="text-gray-400" /> Listado Dinámico
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {contenedores.map(c => (
                        <ContenedorCard key={c.id} data={c} />
                    ))}
                    {contenedores.length === 0 && (
                        <div className="col-span-full py-12 flex-col-center text-gray-400">
                            <Trash2 size={48} className="mb-4 opacity-50" />
                            <p className="text-lg">No hay datos de contenedores disponibles.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    const bgColors = {
        blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
        orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400',
        red: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
        green: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400'
    };

    return (
        <div className="glass-card p-6 rounded-2xl shadow-lg flex items-center justify-between hover:-translate-y-1 transition-transform cursor-default">
            <div>
                <h4 className="text-gray-500 dark:text-gray-400 text-sm font-semibold mb-1 uppercase tracking-wider">{title}</h4>
                <p className="text-4xl font-extrabold text-gray-900 dark:text-white">{value}</p>
            </div>
            <div className={`h-14 w-14 rounded-full flex-center ${bgColors[color]}`}>
                {icon}
            </div>
        </div>
    );
}

function ContenedorCard({ data }) {
    let statusColor = "green";
    if (data.nivel >= 85) statusColor = "red";
    else if (data.nivel >= 70) statusColor = "orange";

    const progressColors = {
        green: 'bg-green-500 shadow-green-500/50',
        orange: 'bg-orange-500 shadow-orange-500/50',
        red: 'bg-red-500 shadow-red-500/50',
    };

    const badgeColors = {
        green: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border-green-200 dark:border-green-800',
        orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300 border-orange-200 dark:border-orange-800',
        red: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800',
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'No registrado';
        if (timestamp.toDate) return timestamp.toDate().toLocaleString();
        return new Date(timestamp).toLocaleString();
    };

    return (
        <div className="glass-card p-6 rounded-2xl shadow-lg relative overflow-hidden group">
            {/* Glow effect on hover */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 bg-gradient-to-br from-transparent to-${statusColor}-500 transition-opacity`}></div>

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">ID: {data.id.substring(0, 6).toUpperCase()}</h4>
                    <div className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeColors[statusColor]}`}>
                        <div className={`w-2 h-2 rounded-full ${statusColor === 'red' ? 'bg-red-500 animate-pulse' : `bg-${statusColor}-500`}`}></div>
                        {data.estado || (statusColor === 'red' ? 'Crítico' : 'Normal')}
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-3xl font-extrabold text-gray-900 dark:text-white">
                        {data.nivel}%
                    </div>
                </div>
            </div>

            <div className="space-y-3 mb-6 relative z-10">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 gap-2">
                    <Battery size={16} className={data.bateria < 20 ? 'text-red-500' : 'text-gray-400'} />
                    <span>Batería: <strong>{data.bateria}%</strong></span>
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 gap-2">
                    <Clock size={16} className="text-gray-400" />
                    <span className="truncate">Última act: <span className="opacity-80 object-contain text-xs">{formatDate(data.ultima_actualizacion)}</span></span>
                </div>
            </div>

            {/* Progress Bar Container */}
            <div className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden relative z-10">
                <div
                    className={`h-full rounded-full transition-all duration-1000 shadow-lg ${progressColors[statusColor]}`}
                    style={{ width: `${Math.min(data.nivel, 100)}%` }}
                ></div>
            </div>
        </div>
    );
}

function MapaView({ contenedores }) {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: "" // Permite al admin añadir si lo requiere post-deploy
    });

    const [selectedMarker, setSelectedMarker] = useState(null);
    const [mostrarOptima, setMostrarOptima] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [routeError, setRouteError] = useState("");
    const [fallbackPath, setFallbackPath] = useState(null);
    const [fallbackOptimaPath, setFallbackOptimaPath] = useState(null);

    const mapRef = useRef(null);
    const dirRendererGeneralRef = useRef(null);
    const dirRendererOptimaRef = useRef(null);

    const puntoBase = {
        lat: -16.42433,
        lng: -71.52168
    };

    const mapContainerStyle = {
        width: '100%',
        height: '100%',
        borderRadius: '1rem'
    };

    const defaultCenter = puntoBase;

    useEffect(() => {
        if (!isLoaded || !mapRef.current) return;
        calcularRutaGeneral();
        if (mostrarOptima) {
            calcularRutaOptima();
        } else {
            if (dirRendererOptimaRef.current) dirRendererOptimaRef.current.setMap(null);
            setFallbackOptimaPath(null);
        }
    }, [contenedores, isLoaded, mostrarOptima]);

    const onMapLoad = (map) => {
        mapRef.current = map;
        dirRendererGeneralRef.current = new window.google.maps.DirectionsRenderer({
            map: map,
            suppressMarkers: true,
            polylineOptions: {
                strokeColor: "#FF0000",
                strokeWeight: 4,
                strokeOpacity: 0.8
            }
        });

        dirRendererOptimaRef.current = new window.google.maps.DirectionsRenderer({
            map: null,
            suppressMarkers: true,
            polylineOptions: {
                strokeColor: "#00C853",
                strokeWeight: 6,
                strokeOpacity: 0.9,
                zIndex: 10
            }
        });

        calcularRutaGeneral();
    };

    const calcularRutaGeneral = () => {
        if (!mapRef.current || !dirRendererGeneralRef.current || contenedores.length === 0) return;

        const directionsService = new window.google.maps.DirectionsService();
        const waypoints = contenedores.map(c => ({
            location: { lat: c.lat, lng: c.lng },
            stopover: true
        }));

        directionsService.route({
            origin: puntoBase,
            destination: puntoBase,
            waypoints: waypoints,
            optimizeWaypoints: true,
            travelMode: window.google.maps.TravelMode.DRIVING
        }, (result, status) => {
            if (status === window.google.maps.DirectionsStatus.OK) {
                dirRendererGeneralRef.current.setDirections(result);
                setRouteError("");
                setFallbackPath(null);
            } else {
                console.error("Error calculando ruta general:", status);
                setRouteError(`Google Directions API falló (${status}). Se requiere una API Key con facturación para calcular rutas por calles. Mostrando líneas directas de respaldo.`);
                const path = [puntoBase, ...contenedores.map(c => ({ lat: c.lat, lng: c.lng })), puntoBase];
                setFallbackPath(path);
                dirRendererGeneralRef.current.setMap(null); // Ocultar si falló
            }
        });
    };

    const calcularRutaOptima = () => {
        const criticos = contenedores.filter(c => c.nivel >= 85);
        if (criticos.length === 0) {
            setMensaje("No hay contenedores críticos para generar ruta óptima.");
            setMostrarOptima(false);
            if (dirRendererOptimaRef.current) dirRendererOptimaRef.current.setMap(null);
            setFallbackOptimaPath(null);
            setTimeout(() => setMensaje(""), 3000);
            return;
        }

        if (!mapRef.current || !dirRendererOptimaRef.current) return;

        dirRendererOptimaRef.current.setMap(mapRef.current);

        const directionsService = new window.google.maps.DirectionsService();
        const waypoints = criticos.map(c => ({
            location: { lat: c.lat, lng: c.lng },
            stopover: true
        }));

        directionsService.route({
            origin: puntoBase,
            destination: puntoBase,
            waypoints: waypoints,
            optimizeWaypoints: true,
            travelMode: window.google.maps.TravelMode.DRIVING
        }, (result, status) => {
            if (status === window.google.maps.DirectionsStatus.OK) {
                dirRendererOptimaRef.current.setDirections(result);
                setFallbackOptimaPath(null);
            } else {
                console.error("Error calculando ruta óptima:", status);
                const path = [puntoBase, ...criticos.map(c => ({ lat: c.lat, lng: c.lng })), puntoBase];
                setFallbackOptimaPath(path);
                dirRendererOptimaRef.current.setMap(null); // Ocultar si falló
            }
        });
    };

    const toggleRutaOptima = () => {
        setMostrarOptima(prev => !prev);
    };

    const getMarkerIcon = (nivel) => {
        if (nivel >= 85) return "http://maps.google.com/mapfiles/ms/icons/red-dot.png";
        if (nivel >= 70) return "http://maps.google.com/mapfiles/ms/icons/orange-dot.png";
        return "http://maps.google.com/mapfiles/ms/icons/green-dot.png";
    };

    return (
        <div className="animation-fade-in w-full max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col relative">
            <header className="mb-4 shrink-0 flex justify-between items-start md:items-end flex-col md:flex-row gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">Mapa de Distribución IoT</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Ubicación y estado en tiempo real de los contenedores.</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    {routeError && <div className="text-xs text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-3 py-2 rounded-lg max-w-md text-right font-semibold border border-orange-200 dark:border-orange-800 animate-pulse">{routeError}</div>}
                    <div className="flex gap-2 items-center">
                        {mensaje && <span className="text-sm text-red-500 font-bold bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded-lg animate-pulse">{mensaje}</span>}
                        <button
                            onClick={toggleRutaOptima}
                            className={`px-4 py-2 rounded-xl font-bold shadow-md transition-all flex items-center gap-2 ${mostrarOptima ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-white dark:bg-dark-card text-gray-700 dark:text-gray-200 hover:bg-gray-50 border border-gray-200 dark:border-gray-700'}`}
                        >
                            <Route size={18} />
                            {mostrarOptima ? 'Ocultar Ruta Óptima' : 'Mostrar Ruta Óptima'}
                        </button>
                    </div>
                </div>
            </header>

            <div className="glass-card rounded-2xl shadow-xl flex-1 overflow-hidden relative border-[6px] border-white dark:border-dark-card transition-colors">
                {isLoaded ? (
                    <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        center={defaultCenter}
                        zoom={15}
                        onLoad={onMapLoad}
                        options={{
                            streetViewControl: false,
                            mapTypeControl: false,
                            styles: [
                                // Minimalist map styling for dark mode compatibility (basic example)
                                { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }
                            ]
                        }}
                    >
                        {/* Marcador Base */}
                        <Marker
                            position={puntoBase}
                            icon={{
                                url: "http://maps.google.com/mapfiles/ms/icons/blue-pushpin.png",
                                scaledSize: new window.google.maps.Size(40, 40)
                            }}
                            title="Base Municipal"
                            zIndex={999}
                        />

                        {contenedores.map(c => (
                            c.lat && c.lng && (
                                <Marker
                                    key={c.id}
                                    position={{ lat: c.lat, lng: c.lng }}
                                    icon={getMarkerIcon(c.nivel)}
                                    onClick={() => setSelectedMarker(c)}
                                    animation={c.nivel >= 85 ? window.google.maps.Animation.BOUNCE : null}
                                />
                            )
                        ))}

                        {fallbackPath && (
                            <Polyline
                                path={fallbackPath}
                                options={{
                                    strokeColor: "#FF0000",
                                    strokeOpacity: 0.8,
                                    strokeWeight: 4,
                                    geodesic: true
                                }}
                            />
                        )}

                        {mostrarOptima && fallbackOptimaPath && (
                            <Polyline
                                path={fallbackOptimaPath}
                                options={{
                                    strokeColor: "#00C853",
                                    strokeOpacity: 0.9,
                                    strokeWeight: 6,
                                    geodesic: true,
                                    zIndex: 10
                                }}
                            />
                        )}

                        {selectedMarker && (
                            <InfoWindow
                                position={{ lat: selectedMarker.lat, lng: selectedMarker.lng }}
                                onCloseClick={() => setSelectedMarker(null)}
                            >
                                <div className="p-2 text-gray-800 max-w-[200px]">
                                    <h4 className="font-bold border-b pb-1 mb-2">ID: {selectedMarker.id.substring(0, 8)}</h4>
                                    <p className="text-sm"><strong>Nivel:</strong> <span className={selectedMarker.nivel >= 85 ? 'text-red-600 font-bold' : ''}>{selectedMarker.nivel}%</span></p>
                                    <p className="text-sm"><strong>Batería:</strong> {selectedMarker.bateria}%</p>
                                    <p className="text-sm mt-1 text-gray-500">{selectedMarker.estado}</p>
                                </div>
                            </InfoWindow>
                        )}

                        {!contenedores.length && (
                            <div className="absolute inset-0 bg-white/50 dark:bg-black/50 flex-center backdrop-blur-sm z-10">
                                <p className="font-bold text-xl px-4 py-2 bg-white dark:bg-dark-card rounded-lg shadow">No hay datos GPS disponibles</p>
                            </div>
                        )}
                    </GoogleMap>
                ) : (
                    <div className="absolute inset-0 flex-center flex-col bg-gray-100 dark:bg-gray-800">
                        <div className="loader"></div>
                        <p className="mt-4 text-gray-500">Cargando Google Maps API...</p>
                        <p className="text-xs max-w-sm text-center mt-2 opacity-60">Nota: Al no proporcionarse API Key explícita, el mapa visualizará las marcas con recursos limitados o en modo desarrollo.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function RutasView({ contenedores }) {
    const criticalCans = useMemo(() => {
        return contenedores
            .filter(c => c.nivel >= 85)
            .sort((a, b) => b.nivel - a.nivel);
    }, [contenedores]);

    return (
        <div className="animation-fade-in w-full max-w-5xl mx-auto">
            <header className="mb-8">
                <h2 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">Optimización de Rutas</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Simulación de ruta prioritaria basada en nivel de llenado (VRP Simplificado).</p>
            </header>

            {criticalCans.length === 0 ? (
                <div className="glass-card rounded-2xl shadow-lg p-12 text-center flex flex-col items-center justify-center border-l-4 border-green-500">
                    <div className="h-20 w-20 bg-green-100 dark:bg-green-900/30 text-green-500 rounded-full flex-center mb-6">
                        <Route size={40} />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Estado Óptimo</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md">
                        Todos los contenedores se encuentran dentro de niveles aceptables. No se requiere enviar camiones recolectores en ruta crítica en este momento.
                    </p>
                </div>
            ) : (
                <div className="glass-card rounded-2xl shadow-lg p-6 md:p-8">
                    <div className="flex items-center gap-4 mb-8 pb-4 border-b border-gray-200 dark:border-gray-800">
                        <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl">
                            <Route size={28} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold">Ruta Sugerida: Protocolo Crítico</h3>
                            <p className="text-sm text-gray-500">{criticalCans.length} paradas obligatorias generadas</p>
                        </div>
                    </div>

                    <div className="relative border-l-2 border-green-500 ml-4 lg:ml-8 space-y-8 pb-4">
                        {criticalCans.map((c, index) => (
                            <div key={c.id} className="relative pl-8 sm:pl-10">
                                {/* Timeline Dot */}
                                <div className={`absolute -left-[17px] top-1 h-8 w-8 rounded-full border-4 border-white dark:border-dark-card flex-center text-xs font-bold shadow-md
                  ${index === 0 ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
                                    {index + 1}
                                </div>

                                <div className={`glass-card p-5 rounded-xl border ${index === 0 ? 'border-red-500/30 shadow-red-500/10' : 'border-transparent'}`}>
                                    <div className="flex justify-between flex-wrap gap-2">
                                        <h4 className="font-bold text-lg">ID: {c.id}</h4>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${index === 0 ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' : 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'}`}>
                                            {index === 0 ? 'Prioridad 1 (Max)' : 'Recoger'}
                                        </span>
                                    </div>
                                    <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 dark:text-gray-300">
                                        <div>
                                            <span className="block text-xs text-gray-400 uppercase tracking-wide">Nivel de llenado</span>
                                            <span className="font-bold text-red-500 text-lg">{c.nivel}%</span>
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-400 uppercase tracking-wide">Coordenadas</span>
                                            <span className="font-mono">{c.lat.toFixed(4)}, {c.lng.toFixed(4)}</span>
                                        </div>
                                        <div className="col-span-2">
                                            <span className="block text-xs text-gray-400 uppercase tracking-wide">Acción requerida</span>
                                            <span>Vaciado completo y revisión de sensor.</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* End Point */}
                        <div className="relative pl-8 sm:pl-10 mt-8">
                            <div className="absolute -left-[13px] top-1 h-6 w-6 rounded-full border-4 border-white dark:border-dark-card flex-center bg-gray-400">
                            </div>
                            <div className="text-gray-500 dark:text-gray-400 font-medium">Fin de ruta: Retorno a planta de tratamiento.</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}