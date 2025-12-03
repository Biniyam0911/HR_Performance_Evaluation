import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Calendar, User, Award, Download, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import * as XLSX from 'xlsx';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

// Inline types
interface Department {
    id: number;
    name: string;
}

interface Employee {
    id: number;
    name: string;
    position: string;
    departmentId: number;
    department: Department;
}

interface EvaluationAnswer {
    id: number;
    questionId: number;
    rating: number;
    score: number;
}

interface Evaluation {
    id: number;
    evaluateeId: number | null;
    evaluateeName: string;
    departmentId: number;
    evaluatorName: string;
    employeeCategory: string;
    evaluatorRole?: string;
    evaluateeRole?: string;
    division?: string;
    quarter?: string;
    totalScore: number;
    percentile: number;
    createdAt: string;
    evaluatee?: Employee;
    department: Department;
    answers: EvaluationAnswer[];
}

interface Department {
    id: number;
    name: string;
}

interface AnalyticsData {
    averageByDepartment: { name: string; average: number; count: number }[];
    averageByemployeeCategory: { name: string; average: number; count: number }[];
    percentileDistribution: { name: string; value: number }[];
    totalEvaluations: number;
}

const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#3b82f6'];

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
    const [filteredEvaluations, setFilteredEvaluations] = useState<Evaluation[]>([]);
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [filterEmployee, setFilterEmployee] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterEvaluator, setFilterEvaluator] = useState('');
    const [filteremployeeCategory, setFilteremployeeCategory] = useState('');
    const [filterScore, setFilterScore] = useState('');
    const [filterPercentile, setFilterPercentile] = useState('');
    const [filterDate, setFilterDate] = useState('');

    useEffect(() => {
        fetchEvaluations();
    }, []);

    useEffect(() => {
        filterResults();
    }, [filterEmployee, filterDepartment, filterEvaluator, filteremployeeCategory, filterScore, filterPercentile, filterDate, evaluations]);

    const fetchEvaluations = async () => {
        try {
            setLoading(true);
            const [evalsRes, analyticsRes] = await Promise.all([
                axios.get(`${API_URL}/api/evaluations`),
                axios.get(`${API_URL}/api/analytics`)
            ]);
            setEvaluations(evalsRes.data);
            setAnalytics(analyticsRes.data);
        } catch (error) {
            console.error('Failed to fetch data:', error);
            alert('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const filterResults = () => {
        let filtered = evaluations;

        if (filterEmployee) {
            filtered = filtered.filter((evaluation) =>
                evaluation.evaluateeName.toLowerCase().includes(filterEmployee.toLowerCase())
            );
        }

        if (filterDepartment) {
            filtered = filtered.filter(
                (evaluation) => evaluation.department.name === filterDepartment
            );
        }

        if (filterEvaluator) {
            filtered = filtered.filter((evaluation) =>
                evaluation.evaluatorName.toLowerCase().includes(filterEvaluator.toLowerCase())
            );
        }

        if (filteremployeeCategory) {
            filtered = filtered.filter((evaluation) => evaluation.employeeCategory === filteremployeeCategory);
        }

        if (filterScore) {
            filtered = filtered.filter((evaluation) =>
                evaluation.totalScore.toString().includes(filterScore)
            );
        }

        if (filterPercentile) {
            filtered = filtered.filter((evaluation) =>
                evaluation.percentile.toString() === filterPercentile
            );
        }

        if (filterDate) {
            filtered = filtered.filter((evaluation) =>
                new Date(evaluation.createdAt).toLocaleDateString().includes(filterDate)
            );
        }

        setFilteredEvaluations(filtered);
    };

    const uniqueDepartments = Array.from(
        new Set(evaluations.map((e) => e.department.name))
    );

    const uniqueemployeeCategorys = Array.from(
        new Set(evaluations.map((e) => e.employeeCategory))
    );

    const uniquePercentiles = Array.from(
        new Set(evaluations.map((e) => e.percentile))
    ).sort((a, b) => a - b);

    const handleViewEvaluation = async (evaluation: Evaluation) => {
        try {
            // Fetch full setup data to get categories and questions
            const setupResponse = await axios.get(`${API_URL}/api/setup`);
            const { categories } = setupResponse.data;

            // Create employee object from evaluatee or evaluateeName
            const employee = evaluation.evaluatee || {
                name: evaluation.evaluateeName,
                position: '',
                departmentId: evaluation.departmentId,
            };

            navigate('/summary', {
                state: {
                    evaluation,
                    employee,
                    categories,
                },
            });
        } catch (error) {
            console.error('Failed to load evaluation details:', error);
            alert('Failed to load evaluation details');
        }
    };

    const getPerformanceRating = (percentile: number) => {
        if (percentile >= 90) return 'Outstanding';
        if (percentile >= 85) return 'Exceeds Expectation';
        if (percentile >= 80) return 'Meets Expectation';
        if (percentile >= 75) return 'Needs Improvement';
        return 'Unsatisfactory';
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleExport = () => {
        const dataToExport = filteredEvaluations.map(ev => ({
            ID: ev.id,
            Employee: ev.evaluateeName,
            'Employee Role': ev.evaluateeRole || ev.evaluatee?.position || 'N/A',
            Department: ev.department.name,
            Division: ev.division || 'N/A',
            Evaluator: ev.evaluatorName,
            'Evaluator Role': ev.evaluatorRole || ev.employeeCategory,
            Score: ev.totalScore.toFixed(2),
            Percentile: ev.percentile.toFixed(2) + '%',
            'Performance Rating': getPerformanceRating(ev.percentile),
            Date: new Date(ev.createdAt).toLocaleString()
        }));

        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Evaluations");
        XLSX.writeFile(wb, "evaluations_export.xlsx");
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this evaluation? This action cannot be undone.')) return;
        try {
            await axios.delete(`${API_URL}/api/evaluations/${id}`);
            fetchEvaluations(); // Refresh list
        } catch (error) {
            console.error('Failed to delete evaluation:', error);
            alert('Failed to delete evaluation');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl text-gray-600">Loading evaluations...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            View and manage all performance evaluations
                        </p>
                    </div>
                    <button
                        onClick={handleExport}
                        className="mr-4 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        <Download className="w-4 h-4 inline mr-2" />
                        Export to Excel
                    </button>
                    <button
                        onClick={() => navigate('/admin/settings')}
                        className="mr-4 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Settings
                    </button>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                        Logout
                    </button>
                </div>

                {/* Analytics Charts */}
                {analytics && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                        {/* Department Performance */}
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Average Score by Department</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={analytics.averageByDepartment}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="average" fill="#4f46e5" name="Avg Score" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Employee Category Performance */}
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Average Score by Employee Category</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={analytics.averageByemployeeCategory}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="average" fill="#10b981" name="Avg Score" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Percentile Distribution */}
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Percentile Distribution</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={analytics.percentileDistribution}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ percent }: { percent?: number }) => `${((percent || 0) * 100).toFixed(0)}%`}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {analytics.percentileDistribution.map((_entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                )}

                {/* Evaluations Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Employee
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Role
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Department
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Rating
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Score
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                                {/* Filter Row */}
                                <tr className="bg-gray-100">
                                    <th className="px-6 py-2">
                                        <div className="relative">
                                            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                            <input
                                                type="text"
                                                placeholder="Search..."
                                                className="w-full pl-8 pr-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                                                value={filterEmployee}
                                                onChange={(e) => setFilterEmployee(e.target.value)}
                                            />
                                        </div>
                                    </th>
                                    <th className="px-6 py-2">
                                        <select
                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                                            value={filterDepartment}
                                            onChange={(e) => setFilterDepartment(e.target.value)}
                                        >
                                            <option value="">All</option>
                                            {uniqueDepartments.map((dept) => (
                                                <option key={dept} value={dept}>
                                                    {dept}
                                                </option>
                                            ))}
                                        </select>
                                    </th>
                                    <th className="px-6 py-2">
                                        <div className="relative">
                                            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                            <input
                                                type="text"
                                                placeholder="Search..."
                                                className="w-full pl-8 pr-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                                                value={filterEvaluator}
                                                onChange={(e) => setFilterEvaluator(e.target.value)}
                                            />
                                        </div>
                                    </th>
                                    <th className="px-6 py-2">
                                        <select
                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                                            value={filteremployeeCategory}
                                            onChange={(e) => setFilteremployeeCategory(e.target.value)}
                                        >
                                            <option value="">All</option>
                                            {uniqueemployeeCategorys.map((type) => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </th>
                                    <th className="px-6 py-2">
                                        <input
                                            type="text"
                                            placeholder="Filter..."
                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                                            value={filterScore}
                                            onChange={(e) => setFilterScore(e.target.value)}
                                        />
                                    </th>
                                    <th className="px-6 py-2">
                                        <select
                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                                            value={filterPercentile}
                                            onChange={(e) => setFilterPercentile(e.target.value)}
                                        >
                                            <option value="">All</option>
                                            {uniquePercentiles.map((p) => (
                                                <option key={p} value={p}>
                                                    {p > 0 ? `${p}%` : '< 70%'}
                                                </option>
                                            ))}
                                        </select>
                                    </th>
                                    <th className="px-6 py-2">
                                        <input
                                            type="text"
                                            placeholder="Date..."
                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                                            value={filterDate}
                                            onChange={(e) => setFilterDate(e.target.value)}
                                        />
                                    </th>
                                    <th className="px-6 py-2 text-right">
                                        <span className="text-xs text-gray-500">
                                            {filteredEvaluations.length}/{evaluations.length}
                                        </span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredEvaluations.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                            No evaluations found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEvaluations.map((evaluation) => (
                                        <tr
                                            key={evaluation.id}
                                            className="hover:bg-gray-50 transition-colors"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <User className="w-5 h-5 text-gray-400 mr-2" />
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {evaluation.evaluateeName}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {evaluation.evaluatee?.name}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{evaluation.evaluateeRole || evaluation.evaluatee?.position || 'N/A'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{evaluation.department.name}</div>
                                                <div className="text-xs text-gray-500">{evaluation.division}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                    ${evaluation.percentile >= 80 ? 'bg-green-100 text-green-800' :
                                                        evaluation.percentile >= 75 ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-red-100 text-red-800'}`}>
                                                    {getPerformanceRating(evaluation.percentile)} ({evaluation.percentile.toFixed(1)}%)
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <Award className="w-4 h-4 text-yellow-500 mr-1" />
                                                    <span className="text-sm font-bold text-gray-900">
                                                        {evaluation.totalScore.toFixed(2)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-500">
                                                    <Calendar className="w-4 h-4 mr-1" />
                                                    {new Date(evaluation.createdAt).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleViewEvaluation(evaluation)}
                                                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                >
                                                    <Eye className="w-4 h-4 mr-1" />
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(evaluation.id)}
                                                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 ml-2"
                                                >
                                                    <Trash2 className="w-4 h-4 mr-1" />
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Back to Home Button */}
                <div className="mt-6 text-center">
                    <button
                        onClick={() => navigate('/')}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

