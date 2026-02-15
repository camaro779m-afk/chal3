const { useState, useEffect } = React;

// Storage key prefix
const STORAGE_PREFIX = 'intervention_';

function App() {
    const [role, setRole] = useState('admin');
    const [interventions, setInterventions] = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        technician: '',
        priority: 'medium'
    });
    const [notification, setNotification] = useState(null);

    // Load data from storage on mount
    useEffect(() => {
        loadData();
    }, []);

    // Save data whenever it changes
    useEffect(() => {
        saveData();
    }, [interventions, technicians]);

    const loadData = async () => {
        try {
            // Load interventions
            const interventionsResult = await window.storage.get(`${STORAGE_PREFIX}interventions`);
            if (interventionsResult) {
                setInterventions(JSON.parse(interventionsResult.value));
            }

            // Load technicians
            const techniciansResult = await window.storage.get(`${STORAGE_PREFIX}technicians`);
            if (techniciansResult) {
                setTechnicians(JSON.parse(techniciansResult.value));
            } else {
                // Initialize with default technicians
                const defaultTechs = [
                    { id: 1, name: 'Sarah Chen' },
                    { id: 2, name: 'Marcus Johnson' },
                    { id: 3, name: 'Elena Rodriguez' },
                    { id: 4, name: 'Raj Patel' }
                ];
                setTechnicians(defaultTechs);
            }
        } catch (error) {
            console.log('No existing data, starting fresh');
            // Initialize with default technicians
            const defaultTechs = [
                { id: 1, name: 'Sarah Chen' },
                { id: 2, name: 'Marcus Johnson' },
                { id: 3, name: 'Elena Rodriguez' },
                { id: 4, name: 'Raj Patel' }
            ];
            setTechnicians(defaultTechs);
        }
    };

    const saveData = async () => {
        try {
            if (interventions.length > 0) {
                await window.storage.set(`${STORAGE_PREFIX}interventions`, JSON.stringify(interventions));
            }
            if (technicians.length > 0) {
                await window.storage.set(`${STORAGE_PREFIX}technicians`, JSON.stringify(technicians));
            }
        } catch (error) {
            console.error('Error saving data:', error);
        }
    };

    const showNotification = (message) => {
        setNotification(message);
        setTimeout(() => setNotification(null), 3000);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateIntervention = (e) => {
        e.preventDefault();
        
        if (!formData.title || !formData.description || !formData.technician) {
            showNotification('Please fill in all fields');
            return;
        }

        const newIntervention = {
            id: Date.now(),
            ...formData,
            status: 'todo',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        setInterventions(prev => [newIntervention, ...prev]);
        setFormData({
            title: '',
            description: '',
            technician: '',
            priority: 'medium'
        });
        showNotification('Intervention created successfully!');
    };

    const handleStatusChange = (id, newStatus) => {
        setInterventions(prev => 
            prev.map(intervention => 
                intervention.id === id 
                    ? { ...intervention, status: newStatus, updatedAt: new Date().toISOString() }
                    : intervention
            )
        );
        showNotification(`Status updated to ${newStatus.replace('inprogress', 'In Progress')}`);
    };

    const handleDeleteIntervention = (id) => {
        if (confirm('Are you sure you want to delete this intervention?')) {
            setInterventions(prev => prev.filter(intervention => intervention.id !== id));
            showNotification('Intervention deleted');
        }
    };

    const getFilteredInterventions = () => {
        if (role === 'admin') {
            return interventions;
        }
        // For technician view, filter by current technician (simplified)
        return interventions;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'todo': return '#ffaa00';
            case 'inprogress': return '#00d4ff';
            case 'done': return '#00ff94';
            default: return '#8b93a8';
        }
    };

    const getStats = () => {
        const filtered = getFilteredInterventions();
        return {
            total: filtered.length,
            todo: filtered.filter(i => i.status === 'todo').length,
            inProgress: filtered.filter(i => i.status === 'inprogress').length,
            done: filtered.filter(i => i.status === 'done').length
        };
    };

    const stats = getStats();
    const filteredInterventions = getFilteredInterventions();

    return (
        <div className="app-container">
            <header>
                <h1>Intervention Manager</h1>
                <div className="subtitle">Technical Operations Dashboard</div>
            </header>

            <div className="role-selector">
                <button 
                    className={`role-btn ${role === 'admin' ? 'active' : ''}`}
                    onClick={() => setRole('admin')}
                >
                    👤 Admin
                </button>
                <button 
                    className={`role-btn ${role === 'technician' ? 'active' : ''}`}
                    onClick={() => setRole('technician')}
                >
                    🔧 Technician
                </button>
            </div>

            <div className="main-content">
                {role === 'admin' && (
                    <div className="form-section">
                        <h2 className="section-title">Create Intervention</h2>
                        <form onSubmit={handleCreateIntervention}>
                            <div className="form-group">
                                <label htmlFor="title">Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="Brief description of the issue"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="description">Description</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    placeholder="Detailed information about the intervention"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="technician">Assign Technician</label>
                                <select
                                    id="technician"
                                    name="technician"
                                    value={formData.technician}
                                    onChange={handleInputChange}
                                >
                                    <option value="">Select technician...</option>
                                    {technicians.map(tech => (
                                        <option key={tech.id} value={tech.name}>
                                            {tech.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="priority">Priority</label>
                                <select
                                    id="priority"
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleInputChange}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                Create Intervention
                            </button>
                        </form>
                    </div>
                )}

                <div className="list-section" style={role === 'technician' ? { gridColumn: '1 / -1' } : {}}>
                    <h2 className="section-title">
                        {role === 'admin' ? 'All Interventions' : 'My Assigned Interventions'}
                    </h2>

                    <div className="stats-bar">
                        <div className="stat-item">
                            <div className="stat-value">{stats.total}</div>
                            <div className="stat-label">Total</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value" style={{ color: '#ffaa00' }}>{stats.todo}</div>
                            <div className="stat-label">To Do</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value" style={{ color: '#00d4ff' }}>{stats.inProgress}</div>
                            <div className="stat-label">In Progress</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value" style={{ color: '#00ff94' }}>{stats.done}</div>
                            <div className="stat-label">Done</div>
                        </div>
                    </div>

                    {filteredInterventions.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📋</div>
                            <p>No interventions yet. {role === 'admin' ? 'Create one to get started!' : 'Check back later for assignments.'}</p>
                        </div>
                    ) : (
                        <div className="interventions-grid">
                            {filteredInterventions.map(intervention => (
                                <div 
                                    key={intervention.id} 
                                    className="intervention-card"
                                    style={{ '--status-color': getStatusColor(intervention.status) }}
                                >
                                    <div className="intervention-header">
                                        <div>
                                            <div className="intervention-title">{intervention.title}</div>
                                            <div className="intervention-id">ID: {intervention.id}</div>
                                        </div>
                                        <span className={`status-badge status-${intervention.status.toLowerCase()}`}>
                                            {intervention.status === 'inprogress' ? 'In Progress' : intervention.status}
                                        </span>
                                    </div>

                                    <div className="intervention-description">
                                        {intervention.description}
                                    </div>

                                    <div className="intervention-meta">
                                        <div className="meta-item">
                                            <div className="meta-label">Technician</div>
                                            <div className="meta-value">{intervention.technician}</div>
                                        </div>
                                        <div className="meta-item">
                                            <div className="meta-label">Priority</div>
                                            <div className="meta-value">{intervention.priority.toUpperCase()}</div>
                                        </div>
                                        <div className="meta-item">
                                            <div className="meta-label">Created</div>
                                            <div className="meta-value">
                                                {new Date(intervention.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="intervention-actions">
                                        {intervention.status === 'todo' && (
                                            <button 
                                                className="btn btn-primary btn-small"
                                                onClick={() => handleStatusChange(intervention.id, 'inprogress')}
                                            >
                                                Start Work
                                            </button>
                                        )}
                                        {intervention.status === 'inprogress' && (
                                            <>
                                                <button 
                                                    className="btn btn-secondary btn-small"
                                                    onClick={() => handleStatusChange(intervention.id, 'todo')}
                                                >
                                                    Move to To Do
                                                </button>
                                                <button 
                                                    className="btn btn-primary btn-small"
                                                    onClick={() => handleStatusChange(intervention.id, 'done')}
                                                >
                                                    Complete
                                                </button>
                                            </>
                                        )}
                                        {intervention.status === 'done' && (
                                            <button 
                                                className="btn btn-secondary btn-small"
                                                onClick={() => handleStatusChange(intervention.id, 'inprogress')}
                                            >
                                                Reopen
                                            </button>
                                        )}
                                        {role === 'admin' && (
                                            <button 
                                                className="btn btn-danger btn-small"
                                                onClick={() => handleDeleteIntervention(intervention.id)}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {notification && (
                <div className="notification">
                    {notification}
                </div>
            )}
        </div>
    );
}

// Initialize the app
ReactDOM.render(<App />, document.getElementById('root'));
