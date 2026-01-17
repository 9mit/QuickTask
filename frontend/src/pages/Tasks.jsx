import { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/taskService';
import { toast } from 'react-toastify';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import TaskForm from '../components/TaskForm';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 12,
        total: 0,
        pages: 1
    });
    const [filters, setFilters] = useState({
        status: '',
        priority: '',
        search: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    });

    // Modal states
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchTasks = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = {
                page: pagination.page,
                limit: pagination.limit,
                ...filters
            };
            // Remove empty filters
            Object.keys(params).forEach(key => {
                if (!params[key]) delete params[key];
            });

            const response = await taskService.getTasks(params);
            setTasks(response.data || []);
            setPagination(prev => ({
                ...prev,
                total: response.pagination?.total || 0,
                pages: response.pagination?.pages || 1
            }));
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            toast.error('Failed to fetch tasks');
            setTasks([]);
        } finally {
            setIsLoading(false);
        }
    }, [pagination.page, pagination.limit, filters]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handleCreateTask = async (taskData) => {
        setIsSubmitting(true);
        try {
            await taskService.createTask(taskData);
            toast.success('Task created successfully!');
            setIsFormModalOpen(false);
            fetchTasks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create task');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateTask = async (taskData) => {
        if (!selectedTask?._id) return;
        setIsSubmitting(true);
        try {
            await taskService.updateTask(selectedTask._id, taskData);
            toast.success('Task updated successfully!');
            setIsFormModalOpen(false);
            setSelectedTask(null);
            fetchTasks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update task');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteTask = async () => {
        if (!selectedTask?._id) return;
        setIsSubmitting(true);
        try {
            await taskService.deleteTask(selectedTask._id);
            toast.success('Task deleted successfully!');
            setIsDeleteDialogOpen(false);
            setSelectedTask(null);
            fetchTasks();
        } catch (error) {
            toast.error('Failed to delete task');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await taskService.updateTask(taskId, { status: newStatus });
            toast.success(`Task marked as ${newStatus}`);
            fetchTasks();
        } catch (error) {
            toast.error('Failed to update task status');
        }
    };

    const openEditModal = (task) => {
        if (task) {
            setSelectedTask(task);
            setIsFormModalOpen(true);
        }
    };

    const openDeleteDialog = (taskId) => {
        const task = tasks.find(t => t._id === taskId);
        if (task) {
            setSelectedTask(task);
            setIsDeleteDialogOpen(true);
        }
    };

    return (
        <div>
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-fade-in">
                    <div>
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            <span className="w-2 h-8 bg-gradient-to-b from-primary-500 to-accent-500 rounded-full"></span>
                            My Tasks
                        </h1>
                        <p className="text-gray-400 mt-2 ml-5">
                            {pagination.total} {pagination.total === 1 ? 'task' : 'tasks'} total
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            setSelectedTask(null);
                            setIsFormModalOpen(true);
                        }}
                        className="btn-primary flex items-center gap-2 px-6 py-3"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Task
                    </button>
                </div>

                {/* Filters */}
                <div className="mb-8 animate-slide-up">
                    <TaskFilters filters={filters} onFilterChange={handleFilterChange} />
                </div>

                {/* Tasks Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="card p-6 animate-pulse">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="skeleton h-5 w-3/4 rounded"></div>
                                    <div className="skeleton h-8 w-8 rounded-lg"></div>
                                </div>
                                <div className="skeleton h-4 w-full mb-2 rounded"></div>
                                <div className="skeleton h-4 w-2/3 mb-4 rounded"></div>
                                <div className="flex gap-2">
                                    <div className="skeleton h-6 w-16 rounded-full"></div>
                                    <div className="skeleton h-6 w-20 rounded-full"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="card p-12 text-center animate-scale-in">
                        <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl flex items-center justify-center">
                            <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">No tasks found</h3>
                        <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                            {filters.search || filters.status || filters.priority
                                ? 'Try adjusting your filters to see more tasks'
                                : 'Get started by creating your first task'}
                        </p>
                        {!filters.search && !filters.status && !filters.priority && (
                            <button
                                onClick={() => {
                                    setSelectedTask(null);
                                    setIsFormModalOpen(true);
                                }}
                                className="btn-primary inline-flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Create Task
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {tasks.map((task, index) => (
                            <div key={task._id} className="animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
                                <TaskCard
                                    task={task}
                                    onEdit={openEditModal}
                                    onDelete={openDeleteDialog}
                                    onStatusChange={handleStatusChange}
                                />
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-10 animate-fade-in">
                        <button
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                            disabled={pagination.page === 1}
                            className="btn-secondary px-4 py-2 disabled:opacity-30"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        <div className="flex items-center gap-1">
                            {[...Array(pagination.pages)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
                                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${pagination.page === i + 1
                                        ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg'
                                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                        }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                            disabled={pagination.page === pagination.pages}
                            className="btn-secondary px-4 py-2 disabled:opacity-30"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {isFormModalOpen && (
                <Modal
                    isOpen={isFormModalOpen}
                    onClose={() => {
                        setIsFormModalOpen(false);
                        setSelectedTask(null);
                    }}
                    title={selectedTask ? 'Edit Task' : 'Create Task'}
                >
                    <TaskForm
                        task={selectedTask}
                        onSubmit={selectedTask ? handleUpdateTask : handleCreateTask}
                        onCancel={() => {
                            setIsFormModalOpen(false);
                            setSelectedTask(null);
                        }}
                        isLoading={isSubmitting}
                    />
                </Modal>
            )}

            {/* Delete Confirmation */}
            {isDeleteDialogOpen && (
                <ConfirmDialog
                    isOpen={isDeleteDialogOpen}
                    onClose={() => {
                        setIsDeleteDialogOpen(false);
                        setSelectedTask(null);
                    }}
                    onConfirm={handleDeleteTask}
                    title="Delete Task"
                    message={`Are you sure you want to delete "${selectedTask?.title || 'this task'}"? This action cannot be undone.`}
                    confirmText="Delete"
                    isLoading={isSubmitting}
                />
            )}
        </div>
    );
};

export default Tasks;
