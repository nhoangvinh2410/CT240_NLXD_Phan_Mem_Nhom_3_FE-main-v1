import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
    components,
    directives,
    defaults: {
        VDataTable: {
            itemsPerPageOptions: [10, 25, 50, 100],
        },
        VDataTableServer: {
            itemsPerPageOptions: [10, 25, 50, 100],
        },
    },
    theme: {
        defaultTheme: 'light',
        themes: {
            light: {
                colors: {
                    primary: '#1976d2',
                    secondary: '#424242',
                }
            }
        }
    }
})