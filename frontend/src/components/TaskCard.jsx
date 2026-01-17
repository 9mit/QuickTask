const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
    const priorityConfig = {
        Low: { class: 'badge-low', icon: '↓' },
        Medium: { class: 'badge-medium', icon: '→' },
        High: { class: 'badge-high', icon: '↑' }
    };

    const statusConfig = {
        'Todo': { class: 'badge-todo', icon: '○' },
        'In Progress': { class: 'badge-progress', icon: '◐' },
        'Completed': { class: 'badge-completed', icon: '●' }
    };

    const getPriorityConfig = (priority) => priorityConfig[priority] || priorityConfig.Medium;
    const getStatusConfig = (status) => statusConfig[status] || statusConfig.Todo;


    const formatDate = (dateString) => {
        if (!dateString) return null;
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    const isOverdue = () => {
        if (!task.dueDate || task.status === 'Completed') return false;
        return new Date(task.dueDate) < new Date();
    };

    const isDueSoon = () => {
        if (!task.dueDate || task.status === 'Completed') return false;
        const dueDate = new Date(task.dueDate);
        const now = new Date();
        const diffDays = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 2;
    };


    return (
        <div className="card-hover group animate-fade-in">
            <div className="p-5 relative">
                {/* Priority indicator line */}
                <div className={`absolute top-0 left-0 w-1 h-full rounded-l-2xl ${task.priority === 'High' ? 'bg-gradient-to-b from-red-500 to-red-600' :
                    task.priority === 'Medium' ? 'bg-gradient-to-b from-amber-500 to-amber-600' :
                        'bg-gradient-to-b from-emerald-500 to-emerald-600'
                    }`}></div>

                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-3 pl-3">
                    <h3 className="text-base font-semibold text-white group-hover:text-gradient transition-all duration-300 line-clamp-2 leading-snug">
                        {task.title}
                    </h3>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0">
                        <button
                            onClick={() => onEdit(task)}
                            className="p-2 rounded-lg text-gray-500 hover:text-primary-400 hover:bg-primary-500/10 transition-all"
                            title="Edit task"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <button
                            onClick={() => onDelete(task._id)}
                            className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                            title="Delete task"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Description */}
                {task.description && (
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2 pl-3">
                        {task.description}
                    </p>
                )}

                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4 pl-3">
                    <span className={getPriorityConfig(task.priority).class}>
                        <span className="opacity-70">{getPriorityConfig(task.priority).icon}</span>
                        {task.priority || 'Medium'}
                    </span>
                    <span className={getStatusConfig(task.status).class}>
                        <span className="opacity-70">{getStatusConfig(task.status).icon}</span>
                        {task.status || 'Todo'}
                    </span>
                </div>


                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-white/[0.06] pl-3">
                    {task.dueDate ? (
                        <div className={`flex items-center gap-2 text-sm ${isOverdue() ? 'text-red-400' : isDueSoon() ? 'text-amber-400' : 'text-gray-500'
                            }`}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="font-medium">
                                {isOverdue() && <span className="mr-1">⚠</span>}
                                {formatDate(task.dueDate)}
                            </span>
                        </div>
                    ) : (
                        <span className="text-gray-600 text-sm">No due date</span>
                    )}

                    {/* Quick status change */}
                    {task.status !== 'Completed' ? (
                        <button
                            onClick={() => onStatusChange(task._id, task.status === 'Todo' ? 'In Progress' : 'Completed')}
                            className={`text-sm font-medium transition-all flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${task.status === 'Todo'
                                ? 'text-primary-400 hover:bg-primary-500/10'
                                : 'text-emerald-400 hover:bg-emerald-500/10'
                                }`}
                        >
                            {task.status === 'Todo' ? (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Start
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Done
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="flex items-center gap-1.5 text-sm text-emerald-400 font-medium px-3 py-1.5">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Completed
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TaskCard;
