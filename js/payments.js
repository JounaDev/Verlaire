/* ============================================================
   PAYMENTS.JS
   Módulo de pagos desacoplado del resto del sistema.
   Define una arquitectura preparada para integrar pasarelas
   reales (Wompi, Nequi, PSE, tarjetas de crédito). Mientras
   no exista integración real, simula el proceso de checkout.

   Para conectar una pasarela real en el futuro:
   1. Implementar un nuevo objeto que cumpla la interfaz
      PaymentProvider (método `process`).
   2. Registrarlo en PAYMENT_PROVIDERS.
   3. No es necesario modificar cart.js ni la UI del carrito.
   ============================================================ */

/**
 * Interfaz esperada por cada proveedor de pago:
 * {
 *   id: string,
 *   label: string,
 *   process: async (order) => { success: boolean, reference: string, message: string }
 * }
 */

/**
 * Proveedor simulado genérico. Usado mientras no exista
 * integración real con cada pasarela. Simula latencia de red
 * y devuelve una respuesta exitosa con una referencia ficticia.
 */
/* ============================================================
   PAYMENTS.JS
   ============================================================ */

function createSimulatedProvider(id, label) {
  return {
    id,
    label,
    async process(order) {
      await new Promise((resolve) => setTimeout(resolve, 1800));
      return {
        success: true,
        reference: `${id.toUpperCase()}-${Date.now().toString().slice(-8)}`,
        message: `Pago simulado procesado correctamente con ${label}.`,
      };
    },
  };
}

const PAYMENT_PROVIDERS = {
  wompi: {
    id: 'wompi',
    label: 'Wompi',
  async process(order) {
  return new Promise(async (resolve) => {
    const reference = `VER-${Date.now()}`;
    const totalCentavos = Math.round(Number(order.total) * 100);
    const secreto = 'test_integrity_Ahf7Z6uiYhBSP06MywCsCcc0l1hO8rLe';

    const cadena = `${reference}${totalCentavos}COP${secreto}`;
    const encoder = new TextEncoder();
    const data = encoder.encode(cadena);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const integrity = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    const checkout = new WidgetCheckout({
      currency: 'COP',
      amountInCents: totalCentavos,
      reference: reference,
      publicKey: 'pub_test_8t7qdd3x3vKDNthRVlYj8KztnmgIxvWd',
      signature: { integrity },
    });

    checkout.open((result) => {
      const { transaction } = result;
      if (transaction && transaction.status === 'APPROVED') {
        resolve({
          success: true,
          reference: transaction.id,
          message: `Pago aprobado con Wompi. Ref: ${transaction.id}`,
        });
      } else {
        resolve({
          success: false,
          reference: '',
          message: 'El pago no fue completado.',
        });
      }
    });
  });
},
  },
  nequi: createSimulatedProvider('nequi', 'Nequi'),
  pse: createSimulatedProvider('pse', 'PSE'),
  card: createSimulatedProvider('card', 'Tarjeta de crédito'),
};

const PaymentManager = {
  async checkout(providerId, order) {
    const provider = PAYMENT_PROVIDERS[providerId];

    if (!provider) {
      return { success: false, message: 'Método de pago no disponible.' };
    }

    if (!order.items || order.items.length === 0) {
      return { success: false, message: 'El carrito está vacío.' };
    }

    try {
      return await provider.process(order);
    } catch (error) {
      console.error('Error al procesar el pago:', error);
      return { success: false, message: 'Ocurrió un error al procesar el pago. Intenta nuevamente.' };
    }
  },

  getAvailableMethods() {
    return Object.values(PAYMENT_PROVIDERS).map((p) => ({ id: p.id, label: p.label }));
  },
};