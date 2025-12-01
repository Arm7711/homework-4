import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Api from '../../api/Api';
import ArrowBack from '../../assets/icons/arrow-back.svg?react';
import { toast } from 'react-toastify';

const loginInputsField = [
    { name: 'email', type: 'email', id: 'login__email', classN: 'login__input', label: 'Email' },
    { name: 'password', type: 'password', id: 'login__password', classN: 'login__input', label: 'Password' },
];

function Login() {
    const navigate = useNavigate();
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [loginError, setLoginError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');

        if(token){
            navigate('/');
        }
    }, []);
    const validate = () => {
        const { email, password } = loginData;
        if (!email || !password) {
            setLoginError('Email and password are required');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setLoginError('Invalid email format');
            return false;
        }
        setLoginError('');
        return true;
    };

    const submitData = async (e) => {
        e.preventDefault();
        if (!validate()) {
            toast.error(loginError);
        }

        try {
            const data = await Api.login(loginData);
            if (data?.token) localStorage.setItem('token', data.token);
            navigate('/');
        } catch (err) {
            console.log(err);
            setLoginError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <form className='form' onSubmit={submitData}>
            <h1 className='form__title'>Login</h1>

            {loginInputsField.map((item, i) => (
                <div className='form__field' key={i}>
                    <input
                        type={item.type}
                        name={item.name}
                        id={item.id}
                        placeholder=' '
                        className={item.classN}
                        value={loginData[item.name]}
                        onChange={({ target }) =>
                            setLoginData(prev => ({ ...prev, [item.name]: target.value }))
                        }
                    />
                    <label className='label' htmlFor={item.id}>{item.label}</label>
                </div>
            ))}

            <div className='back' onClick={() => navigate(-1)}>
                <ArrowBack className='back__icon' />
            </div>

            <div className='login__info'>
                <p className='info'>Don't have an account?</p>
                <NavLink to='/auth/register' className='info__register'>Register</NavLink>
            </div>

            <button type='submit' className='login__submit'>Sign in</button>
        </form>
    );
}

export default Login;
