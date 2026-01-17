import { useState, useEffect } from 'react';

const TaskForm = ({ task, onSubmit, onCancel, isLoading }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Todo',
        dueDate: ''
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (task) {
            let formattedDate = '';
            if (task.dueDate) {
                try {
                    formattedDate = new Date(task.dueDate).toISOString().split('T')[0];
                } catch (e) {
                    // Fallback if date is invalid
                }
            }

            setFormData({
                title: task.title || '',
                description: task.description || '',
                priority: task.priority || 'Medium',
                status: task.status || 'Todo',
                dueDate: formattedDate
            });
        }
    }, [task]);

    const validate = () => {
        const newErrors = {};
        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
        } else if (formData.title.length > 100) {
            newErrors.title = 'Title must be less than 100 characters';
        }
        if (formData.description && formData.description.length > 500) {
            newErrors.description = 'Description must be less than 500 characters';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;

        const submitData = { ...formData };
        if (!submitData.dueDate) delete submitData.dueDate;
        onSubmit(submitData);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const priorityOptions = [
        { value: 'Low', label: 'Low', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { value: 'Medium', label: 'Medium', color: 'text-amber-400', bg: 'bg-amber-500/10' },
        { value: 'High', label: 'High', color: 'text-red-400', bg: 'bg-red-500/10' }
    ];

    const statusOptions = [
        { value: 'Todo', label: 'Todo' },
        { value: 'In Progress', label: 'In Progress' },
        { value: 'Completed', label: 'Completed' }
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title */}
            <div>
                <label htmlFor="title" className="label">
                    Task Title <span className="text-red-400">*</span>
                </label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className={errors.title ? 'input-error' : 'input'}
                    placeholder="What needs to be done?"
                />
                {errors.title && (
                    <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.title}
                    </p>
                )}
            </div>

            {/* Description */}
            <div>
                <label htmlFor="description" className="label">Description</label>
                <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    className={`${errors.description ? 'input-error' : 'input'} resize-none`}
                    placeholder="Add more details about this task..."
                />
                <div className="flex justify-between mt-1">
                    {errors.description ? (
                        <p className="text-sm text-red-400">{errors.description}</p>
                    ) : (
                        <span></span>
                    )}
                    <span className={`text-xs ${formData.description.length > 450 ? 'text-amber-400' : 'text-gray-600'}`}>
                        {formData.description.length}/500
                    </span>
                </div>
            </div>

            {/* Priority */}
            <div>
                <label className="label">Priority</label>
                <div className="grid grid-cols-3 gap-2">
                    {priorityOptions.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => handleChange({ target: { name: 'priority', value: option.value } })}
                            className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border ${formData.priority === option.value
                                ? `${option.bg} ${option.color} border-current`
                                : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                                }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Status - Only show when editing */}
            {task && (
                <div>
                    <label className="label">Status</label>
                    <div className="grid grid-cols-3 gap-2">
                        {statusOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => handleChange({ target: { name: 'status', value: option.value } })}
                                className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border ${formData.status === option.value
                                    ? 'bg-primary-500/10 text-primary-400 border-primary-500/50'
                                    : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Due Date */}
            <div>
                <label htmlFor="dueDate" className="label">Due Date</label>
                <div className="relative">
                    <input
                        type="date"
                        id="dueDate"
                        name="dueDate"
                        value={formData.dueDate}
                        onChange={handleChange}
                        className="input pl-12"
                    />
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="btn-secondary flex-1 py-3"
                    disabled={isLoading}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="btn-primary flex-1 py-3"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Saving...
                        </span>
                    ) : (
                        task ? 'Save Changes' : 'Create Task'
                    )}
                </button>
            </div>
        </form>
    );
};

export default TaskForm;
