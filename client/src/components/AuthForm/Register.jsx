import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Api from '../../api/Api';
import { toast } from 'react-toastify';
import ArrowBack from '../../assets/icons/arrow-back.svg?react';

const registerInputsField = [
    { name: 'username', type: 'text', id: 'register__username', classN: 'register__input', label: 'Username' },
    { name: 'email', type: 'email', id: 'register__email', classN: 'register__input', label: 'Email' },
    { name: 'address', type: 'text', id: 'register__address', classN: 'register__input', label: 'Address' },
    { name: 'password', type: 'password', id: 'register__password', classN: 'register__input', label: 'Password' },
    { name: 'confirmPassword', type: 'password', id: 'register__confirmPassword', classN: 'register__input', label: 'Confirm Password' },
];

function Register() {
    const navigate = useNavigate();
    const [registerData, setRegisterData] = useState({
        username: '',
        email: '',
        address: '',
        password: '',
        confirmPassword: ''
    });
    const [registerError, setRegisterError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (token) {
            navigate('/');
        }
    }, []);

    const validate = () => {
        const { username, email, address, password, confirmPassword } = registerData;
        if (!username || !email || !password || !confirmPassword) {
            setRegisterError('All fields are required');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setRegisterError('Invalid email format');
            return false;
        }
        if (password !== confirmPassword) {
            setRegisterError('Passwords do not match');
            return false;
        }
        if (password.length < 6) {
            setRegisterError('Password must be at least 6 characters');
            return false;
        }
        setRegisterError('');
        return true;
    };

    const submitData = async (e) => {
        e.preventDefault();
        if (!validate()) {
            if (!validate()) {
                toast.error(registerError)
            }
        }

        const { confirmPassword, ...userData } = registerData;

        try {
            const data = await Api.registration(userData);
            if (data?.token) localStorage.setItem('token', data.token);
            navigate('/auth/login');
        } catch (err) {
            console.log(err);
            setRegisterError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <form className='form' onSubmit={submitData}>
            <h1 className='form__title'>Register</h1>

            {registerInputsField.map((item, i) => (
                <div className='form__field' key={i}>
                    <input
                        type={item.type}
                        name={item.name}
                        id={item.id}
                        placeholder=' '
                        className={item.classN}
                        value={registerData[item.name]}
                        onChange={({ target }) =>
                            setRegisterData(prev => ({ ...prev, [item.name]: target.value }))
                        }
                    />
                    <label className='label' htmlFor={item.id}>{item.label}</label>
                </div>
            ))}

            <div className='back' onClick={() => navigate(-1)}>
                <ArrowBack className='back__icon' />
            </div>

            <div className='login__info'>
                <p className='info'>Already have an account?</p>
                <NavLink to='/auth/login' className='info__register'>Login</NavLink>
            </div>

            <button type='submit' className='login__submit'>Sign up</button>
        </form>
    );
}

export default Register;
