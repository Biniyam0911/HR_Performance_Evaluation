import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';
import { Plus, Trash2, Edit2, Save, X, ChevronDown, ChevronUp } from 'lucide-react';

interface Department {
    id: number;
    name: string;
}

interface QuestionWeight {
    id: number;
    employeeCategory: string;
    weight: number;
}

interface Question {
    id: number;
    text: string;
    categoryId: number;
    category: { id: number; name: string };
    weights: QuestionWeight[];
}

interface Category {
    id: number;
    name: string;
}

const AdminSettings = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'departments' | 'questions' | 'categories'>('departments');

    // Departments State
    const [departments, setDepartments] = useState<Department[]>([]);
    const [newDeptName, setNewDeptName] = useState('');
    const [editingDept, setEditingDept] = useState<Department | null>(null);

    // Questions State
    const [questions, setQuestions] = useState<Question[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [expandedCategory, setExpandedCategory] = useState<number | null>(null);
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

    // Categories State
    const [newCategoryName, setNewCategoryName] = useState('');

    // New Question State
    const [isAddingQuestion, setIsAddingQuestion] = useState(false);
    const [newQuestionText, setNewQuestionText] = useState('');
    const [newQuestionCategory, setNewQuestionCategory] = useState('');
    const [newQuestionWeights, setNewQuestionWeights] = useState({
        SMT: 0.5,
        DIVISION_HEAD: 0.3,
        EMPLOYEE: 0.2
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [deptRes, questRes, setupRes] = await Promise.all([
                axios.get(`${API_URL}/api/departments`),
                axios.get(`${API_URL}/api/questions`),
                axios.get(`${API_URL}/api/setup`)
            ]);
            setDepartments(deptRes.data);
            setQuestions(questRes.data);
            setCategories(setupRes.data.categories);
        } catch (error) {
            console.error('Failed to fetch settings data', error);
            alert('Failed to load settings');
        }
    };

    // --- Department Handlers ---
    const handleAddDepartment = async () => {
        if (!newDeptName.trim()) return;
        try {
            await axios.post(`${API_URL}/api/departments`, { name: newDeptName });
            setNewDeptName('');
            fetchData();
        } catch (error) {
            alert('Failed to add department');
        }
    };

    const handleUpdateDepartment = async () => {
        if (!editingDept || !editingDept.name.trim()) return;
        try {
            await axios.put(`${API_URL}/api/departments/${editingDept.id}`, { name: editingDept.name });
            setEditingDept(null);
            fetchData();
        } catch (error) {
            alert('Failed to update department');
        }
    };

    const handleDeleteDepartment = async (id: number) => {
        if (!confirm('Are you sure? This might affect existing employees.')) return;
        try {
            await axios.delete(`${API_URL}/api/departments/${id}`);
            fetchData();
        } catch (error) {
            alert('Failed to delete department');
        }
    };

    // --- Category Handlers ---
    const handleAddCategory = async () => {
        if (!newCategoryName.trim()) return;
        try {
            await axios.post(`${API_URL}/api/categories`, { name: newCategoryName });
            setNewCategoryName('');
            fetchData();
        } catch (error) {
            alert('Failed to add category');
        }
    };

    const handleDeleteCategory = async (id: number) => {
        if (!confirm('Are you sure? This will delete ALL questions and answers in this category.')) return;
        try {
            await axios.delete(`${API_URL}/api/categories/${id}`);
            fetchData();
        } catch (error) {
            alert('Failed to delete category');
        }
    };

    // --- Question Handlers ---
    const handleAddQuestion = async () => {
        if (!newQuestionText.trim() || !newQuestionCategory) {
            alert('Please fill in text and category');
            return;
        }
        try {
            const weights = [
                { employeeCategory: 'SMT', weight: parseFloat(newQuestionWeights.SMT.toString()) },
                { employeeCategory: 'DIVISION_HEAD', weight: parseFloat(newQuestionWeights.DIVISION_HEAD.toString()) },
                { employeeCategory: 'EMPLOYEE', weight: parseFloat(newQuestionWeights.EMPLOYEE.toString()) }
            ];

            await axios.post(`${API_URL}/api/questions`, {
                text: newQuestionText,
                categoryId: newQuestionCategory,
                weights
            });

            setIsAddingQuestion(false);
            setNewQuestionText('');
            setNewQuestionCategory('');
            fetchData();
        } catch (error) {
            alert('Failed to add question');
        }
    };

    const handleUpdateQuestion = async () => {
        if (!editingQuestion) return;
        try {
            const weights = editingQuestion.weights.map(w => ({
                employeeCategory: w.employeeCategory,
                weight: parseFloat(w.weight.toString())
            }));

            await axios.put(`${API_URL}/api/questions/${editingQuestion.id}`, {
                text: editingQuestion.text,
                weights
            });
            setEditingQuestion(null);
            fetchData();
        } catch (error) {
            alert('Failed to update question');
        }
    };

    const handleDeleteQuestion = async (id: number) => {
        if (!confirm('Are you sure? This will delete the question and its weights.')) return;
        try {
            await axios.delete(`${API_URL}/api/questions/${id}`);
            fetchData();
        } catch (error) {
            alert('Failed to delete question');
        }
    };

    // Group questions by category
    const questionsByCategory = categories.map(cat => ({
        ...cat,
        questions: questions.filter(q => q.categoryId === cat.id)
    }));

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">System Configuration</h1>
                        <p className="mt-2 text-sm text-gray-600">Manage departments, questions, and scoring weights</p>
                    </div>
                    <button
                        onClick={() => navigate('/admin')}
                        className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                        Back to Dashboard
                    </button>
                </div>

                {/* Tabs */}
                <div className="bg-white rounded-lg shadow mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex">
                            <button
                                onClick={() => setActiveTab('departments')}
                                className={`${activeTab === 'departments'
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm`}
                            >
                                Departments
                            </button>
                            <button
                                onClick={() => setActiveTab('questions')}
                                className={`${activeTab === 'questions'
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm`}
                            >
                                Questions & Weights
                            </button>
                            <button
                                onClick={() => setActiveTab('categories')}
                                className={`${activeTab === 'categories'
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm`}
                            >
                                Categories
                            </button>
                        </nav>
                    </div>

                    <div className="p-6">
                        {activeTab === 'departments' ? (
                            <div className="space-y-6">
                                {/* Add Department */}
                                <div className="flex gap-4">
                                    <input
                                        type="text"
                                        placeholder="New Department Name"
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                        value={newDeptName}
                                        onChange={(e) => setNewDeptName(e.target.value)}
                                    />
                                    <button
                                        onClick={handleAddDepartment}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add
                                    </button>
                                </div>

                                {/* Department List */}
                                <div className="bg-gray-50 rounded-md border border-gray-200 divide-y divide-gray-200">
                                    {departments.map((dept) => (
                                        <div key={dept.id} className="p-4 flex justify-between items-center">
                                            {editingDept?.id === dept.id ? (
                                                <div className="flex gap-2 flex-1 mr-4">
                                                    <input
                                                        type="text"
                                                        className="flex-1 px-2 py-1 border rounded"
                                                        value={editingDept.name}
                                                        onChange={(e) => setEditingDept({ ...editingDept, name: e.target.value })}
                                                    />
                                                    <button onClick={handleUpdateDepartment} className="text-green-600 hover:text-green-800"><Save className="w-4 h-4" /></button>
                                                    <button onClick={() => setEditingDept(null)} className="text-gray-600 hover:text-gray-800"><X className="w-4 h-4" /></button>
                                                </div>
                                            ) : (
                                                <span className="text-gray-900 font-medium">{dept.name}</span>
                                            )}

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setEditingDept(dept)}
                                                    className="p-1 text-indigo-600 hover:text-indigo-800"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteDepartment(dept.id)}
                                                    className="p-1 text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : activeTab === 'questions' ? (
                            <div className="space-y-6">
                                {/* Add Question Button */}
                                {!isAddingQuestion && (
                                    <button
                                        onClick={() => setIsAddingQuestion(true)}
                                        className="w-full py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-indigo-500 hover:text-indigo-500 flex items-center justify-center"
                                    >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add New Question
                                    </button>
                                )}

                                {/* Add Question Form */}
                                {isAddingQuestion && (
                                    <div className="bg-gray-50 p-4 rounded-lg border border-indigo-200">
                                        <h3 className="text-sm font-bold text-gray-900 mb-3">New Question</h3>
                                        <div className="space-y-4">
                                            <select
                                                className="w-full px-3 py-2 border rounded-md"
                                                value={newQuestionCategory}
                                                onChange={(e) => setNewQuestionCategory(e.target.value)}
                                            >
                                                <option value="">Select Category</option>
                                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Question Text"
                                                className="w-full px-3 py-2 border rounded-md"
                                                value={newQuestionText}
                                                onChange={(e) => setNewQuestionText(e.target.value)}
                                            />
                                            <div className="grid grid-cols-3 gap-4">
                                                {Object.entries(newQuestionWeights).map(([type, weight]) => (
                                                    <div key={type}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">{type}</label>
                                                        <input
                                                            type="number"
                                                            step="0.1"
                                                            className="w-full px-2 py-1 border rounded-md"
                                                            value={weight}
                                                            onChange={(e) => setNewQuestionWeights(prev => ({ ...prev, [type]: parseFloat(e.target.value) }))}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => setIsAddingQuestion(false)} className="px-3 py-1 text-gray-600">Cancel</button>
                                                <button onClick={handleAddQuestion} className="px-3 py-1 bg-indigo-600 text-white rounded-md">Save</button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Questions List */}
                                <div className="space-y-4">
                                    {questionsByCategory.map((cat) => (
                                        <div key={cat.id} className="border border-gray-200 rounded-lg overflow-hidden">
                                            <button
                                                onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
                                                className="w-full px-4 py-3 bg-gray-50 flex justify-between items-center hover:bg-gray-100"
                                            >
                                                <span className="font-medium text-gray-900">{cat.name}</span>
                                                {expandedCategory === cat.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                            </button>

                                            {expandedCategory === cat.id && (
                                                <div className="divide-y divide-gray-200">
                                                    {cat.questions.map((q) => (
                                                        <div key={q.id} className="p-4 bg-white">
                                                            {editingQuestion?.id === q.id ? (
                                                                <div className="space-y-3">
                                                                    <input
                                                                        type="text"
                                                                        className="w-full px-3 py-2 border rounded-md"
                                                                        value={editingQuestion.text}
                                                                        onChange={(e) => setEditingQuestion({ ...editingQuestion, text: e.target.value })}
                                                                    />
                                                                    <div className="grid grid-cols-3 gap-4 bg-gray-50 p-3 rounded">
                                                                        {['SMT', 'DIVISION_HEAD', 'EMPLOYEE'].map((type) => {
                                                                            const weight = editingQuestion.weights.find(w => w.employeeCategory === type)?.weight || 0;
                                                                            return (
                                                                                <div key={type}>
                                                                                    <label className="block text-xs font-medium text-gray-500 mb-1">{type}</label>
                                                                                    <input
                                                                                        type="number"
                                                                                        step="0.1"
                                                                                        className="w-full px-2 py-1 border rounded-md"
                                                                                        value={weight}
                                                                                        onChange={(e) => {
                                                                                            const newWeights = editingQuestion.weights.map(w =>
                                                                                                w.employeeCategory === type ? { ...w, weight: parseFloat(e.target.value) } : w
                                                                                            );
                                                                                            // If weight didn't exist (shouldn't happen with seed but possible), add it
                                                                                            if (!newWeights.find(w => w.employeeCategory === type)) {
                                                                                                newWeights.push({ id: 0, employeeCategory: type, weight: parseFloat(e.target.value) });
                                                                                            }
                                                                                            setEditingQuestion({ ...editingQuestion, weights: newWeights });
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                    <div className="flex justify-end gap-2">
                                                                        <button onClick={() => setEditingQuestion(null)} className="px-3 py-1 text-gray-600">Cancel</button>
                                                                        <button onClick={handleUpdateQuestion} className="px-3 py-1 bg-indigo-600 text-white rounded-md">Save</button>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    <div className="flex justify-between items-start mb-2">
                                                                        <p className="text-gray-900">{q.text}</p>
                                                                        <div className="flex gap-2">
                                                                            <button onClick={() => setEditingQuestion(q)} className="text-indigo-600 hover:text-indigo-800"><Edit2 className="w-4 h-4" /></button>
                                                                            <button onClick={() => handleDeleteQuestion(q.id)} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4" /></button>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex gap-4 text-xs text-gray-500">
                                                                        {q.weights.map(w => (
                                                                            <span key={w.id} className="bg-gray-100 px-2 py-1 rounded">
                                                                                {w.employeeCategory}: <strong>{w.weight}</strong>
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Add Category */}
                                <div className="flex gap-4">
                                    <input
                                        type="text"
                                        placeholder="New Category Name"
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                        value={newCategoryName}
                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                    />
                                    <button
                                        onClick={handleAddCategory}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add
                                    </button>
                                </div>

                                {/* Category List */}
                                <div className="bg-gray-50 rounded-md border border-gray-200 divide-y divide-gray-200">
                                    {categories.map((cat) => (
                                        <div key={cat.id} className="p-4 flex justify-between items-center">
                                            <span className="text-gray-900 font-medium">{cat.name}</span>
                                            <button
                                                onClick={() => handleDeleteCategory(cat.id)}
                                                className="p-1 text-red-600 hover:text-red-800"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSettings;

