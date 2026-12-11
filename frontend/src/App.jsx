import { Container } from 'react-bootstrap'
import { Route, Routes } from 'react-router-dom'
import AppNavbar from './components/AppNavbar'
import { PrivateRoute, PublicOnlyRoute } from './components/RouteGuards'
import Favorites from './pages/Favorites'
import Home from './pages/Home'
import Login from './pages/Login'
import MyPosts from './pages/MyPosts'
import NotFound from './pages/NotFound'
import PostDetail from './pages/PostDetail'
import PostEditor from './pages/PostEditor'
import Profile from './pages/Profile'
import Register from './pages/Register'
import Shop from './pages/Shop'

export default function App () {
  return (
    <>
      <AppNavbar />
      <Container as='main' className='py-4'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route element={<PublicOnlyRoute />}>
            <Route path='/registro' element={<Register />} />
            <Route path='/login' element={<Login />} />
          </Route>
          <Route element={<PrivateRoute />}>
            <Route path='/tienda' element={<Shop />} />
            <Route path='/publicaciones/:id' element={<PostDetail />} />
            <Route path='/publicaciones/:id/editar' element={<PostEditor />} />
            <Route path='/publicar' element={<PostEditor />} />
            <Route path='/perfil' element={<Profile />} />
            <Route path='/mis-publicaciones' element={<MyPosts />} />
            <Route path='/favoritos' element={<Favorites />} />
          </Route>
          <Route path='*' element={<NotFound />} />
        </Routes>
      </Container>
    </>
  )
}
