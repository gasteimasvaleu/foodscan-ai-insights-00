
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				'inter': ['Inter', 'sans-serif'],
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
				DEFAULT: '#FD46A1',
					foreground: 'hsl(var(--primary-foreground))',
					50: '#FFF5F8',
					100: '#FFE4EF',
					500: '#FD46A1',
					600: '#E53D8F',
					700: '#CC357D'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				success: {
					DEFAULT: '#22C55E',
					50: '#F0FDF4',
					100: '#DCFCE7',
					500: '#22C55E',
					600: '#16A34A',
					foreground: 'hsl(0 0% 100%)'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				bento: {
					dark: 'hsl(var(--bento-dark))',
					'dark-foreground': 'hsl(var(--bento-dark-foreground))',
					on: 'hsl(var(--bento-on-color))',
					glass: 'hsl(var(--bento-glass))',
					light: 'hsl(var(--bento-light))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			backgroundImage: {
				'gradient-primary': '#F7FAFB',
				'gradient-card': 'linear-gradient(145deg, #FFFFFF 0%, #FFF5F8 100%)',
				'bento-dark-gradient': 'var(--gradient-bento-dark)',
				'bento-pink-gradient': 'var(--gradient-bento-pink)',
				'bento-hydration-gradient': 'var(--gradient-bento-hydration)',
				'bento-fasting-gradient': 'var(--gradient-bento-fasting)',
				'bento-light-gradient': 'var(--gradient-bento-light)',
			},
			boxShadow: {
				bento: 'var(--shadow-bento)',
				'bento-lg': 'var(--shadow-bento-lg)',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'fade-in': {
					'0%': {
						opacity: '0',
						transform: 'translateY(10px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				'scale-in': {
					'0%': {
						transform: 'scale(0.95)',
						opacity: '0'
					},
					'100%': {
						transform: 'scale(1)',
						opacity: '1'
					}
				},
				'pulse-glow': {
					'0%, 100%': {
						boxShadow: '0 0 0 0 rgba(204, 0, 85, 0.4)'
					},
					'50%': {
						boxShadow: '0 0 0 10px rgba(204, 0, 85, 0)'
					}
				},
				gradient: {
					"0%": { backgroundPosition: "0% 50%" },
					"50%": { backgroundPosition: "100% 50%" },
					"100%": { backgroundPosition: "0% 50%" },
				},
				flip: {
					to: { transform: "rotate(360deg)" },
				},
				rotate: {
					to: { transform: "rotate(90deg)" },
				},
				shine: {
					'0%': { transform: 'translateX(-120%) skewX(-12deg)' },
					'60%': { transform: 'translateX(220%) skewX(-12deg)' },
					'100%': { transform: 'translateX(220%) skewX(-12deg)' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.3s ease-out',
				'scale-in': 'scale-in 0.2s ease-out',
				'pulse-glow': 'pulse-glow 2s infinite',
				gradient: "gradient var(--animation-duration, 8s) linear infinite",
				flip: "flip 6s infinite steps(2, end)",
				rotate: "rotate 3s linear infinite both",
				shine: 'shine 2.8s ease-in-out infinite',

			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
