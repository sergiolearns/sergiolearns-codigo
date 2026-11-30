% Programa 5: reconocer una cuádrica por los signos
% Del artículo «Espacio 3D y cuádricas — práctica con MATLAB: el plano del tejado por tres puntos, la recta que lo atraviesa y las cuádricas dibujadas con sus trazas (para girarlas hasta entenderlas)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-practica/
% Programa 5: ¿qué cuádrica es Ax^2 + By^2 + Cz^2 = J?
tipoCuadrica(1, 1, 1/9, 1)       % x^2 + y^2 + z^2/9 = 1
tipoCuadrica(1, 1, -1, 1)        % la torre, con a = c = 1
tipoCuadrica(1, 1, -1, -1)       % x^2 + y^2 - z^2 = -1
tipoCuadrica(1, 1, -1, 0)        % x^2 + y^2 - z^2 = 0
trazaZ(1, 1, -1, -1, 0.5)        % la de dos hojas cortada en z = 0.5
trazaZ(1, 1, -1, -1, 3)          % y en z = 3

function tipoCuadrica(A, B, C, J)
  s = [A B C];
  if J < 0, s = -s; J = -J; end            % que la derecha sea positiva
  m = sum(s < 0);                          % cuántos coeficientes negativos
  if J > 0
    nombres = {'elipsoide', 'hiperboloide de una hoja', 'hiperboloide de dos hojas', 'ningún punto'};
    t = nombres{m + 1};
  elseif m == 0 || m == 3
    t = 'solo el origen';
  else
    t = 'cono';
  end
  fprintf('%gx^2 %+gy^2 %+gz^2 = %g  ->  %s\n', s(1), s(2), s(3), J, t)
end

function trazaZ(A, B, C, J, k)
  R = J - C*k^2;                           % lo que queda a la derecha al poner z = k
  if R == 0
    t = 'un punto o dos rectas';
  elseif A*B < 0
    t = 'hipérbola';
  elseif A*R > 0
    t = 'elipse (o circunferencia)';
  else
    t = 'nada';
  end
  fprintf('  traza z = %g: %gx^2 %+gy^2 = %g  ->  %s\n', k, A, B, R, t)
end
