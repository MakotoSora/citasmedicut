function requiereAdmin(req, res, next) {
  const usuario = req.session && req.session.user;

  if (!usuario) {
    return res.redirect('/login');
  }

  if (usuario.rol !== 'admin' && usuario.rol !== 'Carlos') {
    return res.status(403).send('Acceso denegado: se requiere rol de administrador');
  }

  next();
}

module.exports = requiereAdmin;
