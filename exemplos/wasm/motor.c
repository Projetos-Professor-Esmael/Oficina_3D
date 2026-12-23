// Motor WebAssembly do jogo: perseguição dos zumbis (C compilado)
static double saida[3];
__attribute__((used)) double* perseguir(double dx,double dz,double velocidade,double dt){
  double dist=__builtin_sqrt(dx*dx+dz*dz);
  if(dist<0.0001){saida[0]=0;saida[1]=0;saida[2]=dist;return saida;}
  double passo=velocidade*dt/dist;
  saida[0]=dx*passo; saida[1]=dz*passo; saida[2]=dist;
  return saida;
}
