import { useState } from 'react'
import { Route, Switch } from "wouter";
import './App.css'
import Login from './pages/Clients/Login/Login'
import Register from './pages/Clients/Register/Register'
import Home from './pages/Clients/Home'
import HomeClub from './pages/Organizadores/Home';
import Publicaciones from './pages/Clients/Publicaciones';
import Rastro from './pages/Clients/Rastro';
import PerfilOrganizacion from './pages/Clients/PerfilOrganizacion/PerfilOrganizacion';
import { Redirect } from 'wouter';
import PublicLayout from './layouts/PublicLayout';
import PrivateLayout from './layouts/PrivateLayout';
import PrivateOrgLayout from './layouts/PrivateOrgLayout';
import NoEncontrada from './pages/Clients/NoEncontrada';
import AuthLayout from './layouts/AuthLayout';

import RutaOrganizacion from './components/RutaOrganizacion';

import OrgControlPanel from './pages/Organizadores/OrganizacionPage/OrganizacionControlPanel';
import OrgPublicaciones from './pages/Organizadores/OrganizacionPage/OrganizacionPublicacion';
import OrgEventos from './pages/Organizadores/OrganizacionPage/OrganizacionEventos';
import OrgEntradas from "./pages/Organizadores/OrganizacionPage/OrganizacionEntradas";
import OrgCuentas from './pages/Organizadores/OrganizacionPage/OrganizacionCuentas';

import RutaProtegida from './components/RutaProtegida';
import RutaPublica from './components/RutaPublica';
import RutaProtegidaClub from './components/RutaProtegidaClub';
import RutaPublicaClub from './components/RutaPublicaClub';
import Membresia from './pages/Clients/Membresia/Membresia';
import LoginClub from './pages/Organizadores/Login/LoginClub';
import OrganizacionSeccion from "./pages/Organizadores/OrganizacionPage/OrganizacionSeccion";
import PanelAdmin from "./pages/Admin/PanelAdmin";

import { CartProvider } from "./context/CartContext";
import Carrito from "./pages/Clients/Carrito/Carrito";
import CrearOrganizacion from './pages/Organizadores/CrearOrganizacion';
import GestionEvento from "./pages/Organizadores/OrganizacionPage/GestionEvento";
function App() {


  return (
    <>

      <CartProvider>
        <Switch>
          <Route path="/">
            <Redirect to="/publico/" />
          </Route>


          {/* RUTAS PÚBLICAS */}

          <Route path="/publico/">
            <PublicLayout>
              <Home />
            </PublicLayout>
          </Route>

          <Route path="/publico/publicaciones">
            <PublicLayout>
              <Publicaciones />
            </PublicLayout>
          </Route>

          <Route path="/publico/rastro">
            <PublicLayout>
              <Rastro />
            </PublicLayout>
          </Route>

          <Route path="/publico/login">
            <RutaPublica>
              <AuthLayout>
                <Login />
              </AuthLayout>
            </RutaPublica>
          </Route>

          <Route path="/publico/register">
            <RutaPublica>
              <AuthLayout>
                <Register />
              </AuthLayout>
            </RutaPublica>
          </Route>

          <Route path="/publico/organizacion/:id">
            <PublicLayout>
              <PerfilOrganizacion />
            </PublicLayout>
          </Route>

          <Route path="/publico/membresia">
            <RutaProtegida>
              <PublicLayout>
                <Membresia />
              </PublicLayout>
            </RutaProtegida>
          </Route>

          <Route path="/publico/carrito">
            <PublicLayout>
              <Carrito />
            </PublicLayout>
          </Route>









          <Route path="/privado/login">
            <RutaPublicaClub>
              <AuthLayout>
                <LoginClub />
              </AuthLayout>
            </RutaPublicaClub>
          </Route>

          <Route path="/privado/">
            <RutaProtegidaClub>
              <RutaOrganizacion>
                <PrivateLayout>
                  <HomeClub />
                </PrivateLayout>
              </RutaOrganizacion>
            </RutaProtegidaClub>
          </Route>

          <Route path="/privado/crear-org">
            <RutaProtegida soloSocios>
              <CrearOrganizacion />
            </RutaProtegida>
          </Route>

          <Route path="/privado/organizacion/:id" nest>
            <RutaProtegidaClub>
              <RutaOrganizacion>
                <PrivateOrgLayout>
                  <Switch>
                    <Route path="/" component={OrgControlPanel} />
                    <Route path="/publicaciones" component={OrgPublicaciones} />
                    <Route path="/eventos" component={OrgEventos} />
                    <Route path="/entradas" component={OrgEntradas} />
                    <Route path="/cuentas" component={OrgCuentas} />
                    <Route path="/evento/:eventoId/gestion" component={GestionEvento} />
                    <Route path="/seccion" component={OrganizacionSeccion} />
                  </Switch>
                </PrivateOrgLayout>
              </RutaOrganizacion>
            </RutaProtegidaClub>
          </Route>

          <Route path="/admin">
            <RutaProtegida roles={["admin"]}>
              <PanelAdmin />
            </RutaProtegida>
          </Route>








          <Route>
            <NoEncontrada />
          </Route>

        </Switch>
      </CartProvider>
    </>
  )
}

export default App
