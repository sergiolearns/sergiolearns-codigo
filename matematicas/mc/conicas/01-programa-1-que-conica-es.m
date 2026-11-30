% Programa 1: ¿qué cónica es?
% Del artículo «Cónicas — práctica con MATLAB: el programa que reconoce una cónica, completa los cuadrados y la dibuja con sus elementos (como el de clase, pero a nuestra manera)»
% https://sergiolearns.com/conicas-practica/
% Programa 1: ¿qué cónica es? Solo mira A, B y C
tipoConica(1, 0, 1)       % la zona de cobertura: x^2 + y^2 - 6x + 4y - 12 = 0
tipoConica(24, 0, 25)     % la órbita del satélite
tipoConica(4, 0, -9)      % la sonda que no vuelve
tipoConica(0, 0, 1)       % y^2 + 4y - 8x + 20 = 0
tipoConica(5, -6, 5)      % la elipse girada: 5x^2 - 6xy + 5y^2 - 8 = 0

function tipoConica(A, B, C)
  d = B^2 - 4*A*C;                 % el discriminante
  if d < 0 && B == 0 && A == C     % sin xy y con el mismo coeficiente
    t = 'circunferencia';
  elseif d < 0
    t = 'elipse';
  elseif d == 0
    t = 'parábola';
  else
    t = 'hipérbola';
  end
  fprintf('A = %3g, B = %3g, C = %3g  ->  B^2 - 4AC = %5g: %s\n', A, B, C, d, t)
end
