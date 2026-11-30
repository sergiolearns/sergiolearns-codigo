% Programa 4: dibujar la cónica con sus elementos
% Del artículo «Cónicas — práctica con MATLAB: el programa que reconoce una cónica, completa los cuadrados y la dibuja con sus elementos (como el de clase, pero a nuestra manera)»
% https://sergiolearns.com/conicas-practica/
% Programa 4: la órbita dibujada con la Tierra en su foco
dibujaConica(24, 25, -96, 0, -2304)

function dibujaConica(A, C, D, E, F)
  f = @(x, y) A*x.^2 + C*y.^2 + D*x + E*y + F;   % la ecuación general, como función
  h = -D/(2*A); k = -E/(2*C);                     % el centro, como en el programa 2
  R = A*h^2 + C*k^2 - F; p = R/A; q = R/C;        % los denominadores
  horiz = p > q;                                  % ¿eje mayor (o real) horizontal?
  a = sqrt(abs(max(p, q)));                       % a va con el denominador mayor
  if p > 0 && q > 0, c = sqrt(abs(p - q)); else, c = sqrt(abs(p) + abs(q)); end
  L = a + c + 2;                                  % ventana con margen
  fimplicit(f, [h-L h+L k-L k+L])
  hold on
  if horiz
    plot([h-c h+c], [k k], 'ro')                  % focos en horizontal
    plot([h-a h+a], [k k], 'ko')                  % vértices
  else
    plot([h h], [k-c k+c], 'ro')
    plot([h h], [k-a k+a], 'ko')
  end
  plot(h, k, 'ko')
  text(h, k - 1, 'C')
  axis equal
  grid on
  title(sprintf('Centro (%g, %g), a = %.2f, c = %.2f', h, k, a, c))
  hold off
end
