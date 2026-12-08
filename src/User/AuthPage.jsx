import { useLocation, useNavigate } from 'react-router-dom'
import Login from './Login'
import SignUp from './SignUp'

// صفحة وحدة لـ Login و Sign up: التبويب بيتحدد من الـ URL
// (/user/login أو /user/signUp) فالروابط والـ back بالمتصفح بتضل شغالة.
const AuthPage = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isSignUp = pathname.toLowerCase().endsWith('/signup')

  const goTo = (tab) => {
    navigate(tab === 'signup' ? '/user/signUp' : '/user/login')
  }

  return (
    <div className='auth-form'>
      <div className='auth-tabs' role='tablist' aria-label='Authentication'>
        <button
          type='button'
          role='tab'
          aria-selected={!isSignUp}
          className={`auth-tab ${!isSignUp ? 'active' : ''}`}
          onClick={() => goTo('login')}
        >
          Log in
        </button>
        <button
          type='button'
          role='tab'
          aria-selected={isSignUp}
          className={`auth-tab ${isSignUp ? 'active' : ''}`}
          onClick={() => goTo('signup')}
        >
          Sign up
        </button>
      </div>

      {isSignUp ? <SignUp /> : <Login />}
    </div>
  )
}

export default AuthPage