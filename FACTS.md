# Fact sheet: Why the sky is blue but sunsets are red

Every claim on the page, and where it comes from. Numbers marked **[computed]** are calculated live by the page's own code, using the formulas cited.

## Core physics

| Claim | Source |
|---|---|
| Sunlight contains all visible wavelengths, roughly 380–750 nm. Modeled here as a 5,778 K blackbody. | Standard. Blackbody approximation of the solar spectrum: Hansen & Travis 1974. |
| Particles much smaller than the wavelength (like N₂ and O₂ molecules) scatter light with intensity proportional to 1/λ⁴. This is Rayleigh scattering. | Strutt (Rayleigh) 1871. |
| Blue (450 nm) scatters (700/450)⁴ ≈ 5.9× more than red (700 nm). Violet (400 nm) scatters ≈ 9.4× more than red. | **[computed]** from 1/λ⁴ |
| Air molecules alone are enough to make the sky blue; dust isn't needed. | Rayleigh 1899. |
| The scattering really comes from tiny random fluctuations in air density. Einstein's 1910 theory explains it and connects it to the number of molecules. | Einstein 1910. |
| Rayleigh optical depth of the whole atmosphere at sea level: about 0.36 at 400 nm, 0.22 at 450 nm, 0.097 at 550 nm, 0.036 at 700 nm. | **[computed]** Hansen & Travis 1974 formula τ = 0.008569 λ⁻⁴ (1 + 0.0113 λ⁻² + 0.00013 λ⁻⁴), λ in µm. Agrees with Bucholtz 1995 to within a few %. |
| Relative air mass: 1 with the sun overhead, about 2 at 30° elevation, about 5.6 at 10°, about 38 at the horizon. | **[computed]** Kasten & Young 1989 formula. |
| With the sun overhead, in clean air, about 80% of 450 nm light and 96% of 700 nm light reaches the ground directly. At the horizon it's about 0.02% (about 2 in 10,000) for 450 nm and about 25% for 700 nm. | **[computed]** T = exp(−τ·AM), from the two rows above. Pure Rayleigh only (no dust or haze), so real sunsets are dimmer. |

## Scale comparisons

| Claim | Source |
|---|---|
| Visible light is about 400–700 nm. A human hair is about 50–100 µm thick, so roughly a hundred times wider. | Standard reference values. |
| N₂ and O₂ molecules are a few tenths of a nanometer across, so about a thousand times smaller than a light wave. | Standard (kinetic diameters ≈ 0.35 nm). |
| Typical cloud droplets are about 10 µm across, so about twenty times longer than a light wave. | Standard cloud physics. Hansen & Travis 1974 use droplet sizes around this. |
| The blue scattered out of a sunset beam lights the sky over people under that stretch of path, for whom the Sun is a few degrees higher. | Geometry: ~320 km of path ≈ 320/6,360 rad ≈ 2.9° of arc, so the Sun is about 3° higher there. |
| Clouds at sunset glow orange because they scatter the reddened sunlight that reaches them. | Follows from Mie scattering of the transmitted beam (clouds scatter all colors about equally). Hansen & Travis 1974. |
| At sunset, sunlight skims through hundreds of kilometers of the lower atmosphere. | Geometry: √(2·R·H) ≈ √(2 × 6,360 km × 8 km) ≈ 320 km for one scale height. |

## Why not violet?

| Claim | Source |
|---|---|
| The sun gives off less violet than blue. | Blackbody at 5,778 K: B(400 nm) / B(450 nm) ≈ 0.9 **[computed]**. The real solar spectrum dips further in the violet because of absorption lines. Hansen & Travis 1974. |
| The chart's three curves are the CIE 1931 color-matching functions x̄, ȳ, z̄, used as a stand-in for the three cone types (the page says so). | Wyman, Sloan & Shirley 2013. |
| Our eyes are much less sensitive to violet than to blue or green. | CIE 1931 luminosity function ȳ(λ). Approximated with Wyman, Sloan & Shirley 2013. |
| The light scattered from the sky is a broad mix of wavelengths, which our eyes see as an unsaturated (pale) sky blue, not violet. | Smith 2005. |

## Sky colors in the simulation

| Claim | Source |
|---|---|
| The hero sky is a single-scattering simulation (Rayleigh and Mie, spherical atmosphere, exponential density). | Nishita et al. 1993. Parameters: Earth radius 6,360 km, atmosphere 60 km, Rayleigh scale height 8 km (Rayleigh β values are the standard ones from graphics literature), Mie scale height 1.2 km, β_R = (5.8, 13.5, 33.1) × 10⁻⁶ m⁻¹ at (680, 550, 440) nm, β_M = 9 × 10⁻⁶ m⁻¹ (a fairly clear day; graphics often use 21 × 10⁻⁶ for a hazier one), g = 0.8. |
| Spectrum to on-screen color uses CIE 1931 color matching functions (analytic approximation) and the standard XYZ → sRGB matrix. | Wyman, Sloan & Shirley 2013. IEC 61966-2-1 (sRGB). |
| Ozone absorption is included: β_O = (0.650, 1.881, 0.085) × 10⁻⁶ m⁻¹ at peak density, in a tent-shaped layer peaking at 25 km (10–40 km). Without it, the simulated twilight zenith turns gray-green, which is exactly Hulburt's 1953 finding. | Hillaire 2020. Hulburt 1953. |
| Simplifications: single scattering only, a fixed amount of haze, and automatic exposure (the picture brightens up to 10× as the light fades, the way your eyes adapt). | Stated on the page. |

## Twists (FAQ)

| Claim | Source |
|---|---|
| Clouds are white because droplets are much bigger than the wavelength of light, so they scatter all colors about equally. | Mie theory. Explained in Hansen & Travis 1974. |
| The sky is paler near the horizon because you're looking through much more air. Light gets scattered many times, the colors mix back toward white. | Smith 2005. Standard. |
| The deep blue overhead during twilight (the "blue hour") is mostly caused by ozone absorbing orange and red light (the Chappuis band), not by Rayleigh scattering. | Hulburt 1953. |
| On Mars, the daytime sky is butterscotch and sunsets are blue. Fine dust scatters blue light forward, close to the direction of the Sun. | NASA/JPL, PIA19400 "Sunset in Mars' Gale Crater" (2015, Curiosity, sol 956). |
| The Moon has no atmosphere, so its sky is black even in daylight. | Standard. |
| After big volcanic eruptions, tiny aerosols high in the atmosphere make sunsets around the world unusually vivid. After Krakatoa (1883), vivid sunsets were seen around the world for months. | Symons (ed.) 1888, *The Eruption of Krakatoa and Subsequent Phenomena*, Royal Society report. |
| Water is blue mostly because it absorbs red light itself (vibrational overtones of the O–H bond), not only because it reflects the sky. | Braun & Smirnov 1993. |
| The Sun is essentially white. It looks slightly yellow from the ground because a little blue has been scattered out. | Follows from the transmission numbers above. Standard. |

## History

| Claim | Source |
|---|---|
| John Tyndall showed in the lab, in the 1860s, that a beam of light through a haze of very fine particles scatters blue light to the side. He thought dust caused the blue sky. | Tyndall 1869. |
| Lord Rayleigh worked out the 1/λ⁴ law in 1871. | Strutt 1871. |
| In 1899 Rayleigh showed that the air molecules themselves are enough to explain it. | Rayleigh 1899. |
| In 1910 Einstein explained the scattering as coming from density fluctuations. | Einstein 1910. |

## Sources (all DOIs checked with tools/check-dois.sh)

1. J. W. Strutt (Lord Rayleigh), "On the light from the sky, its polarization and colour," *Philosophical Magazine* 41, 107–120 (1871). https://doi.org/10.1080/14786447108640452
2. Lord Rayleigh, "On the transmission of light through an atmosphere containing small particles in suspension, and on the origin of the blue of the sky," *Philosophical Magazine* 47, 375–384 (1899). https://doi.org/10.1080/14786449908621276
3. J. Tyndall, "On the blue colour of the sky, the polarization of skylight…," *Proceedings of the Royal Society of London* 17, 223–233 (1869). https://doi.org/10.1098/rspl.1868.0033
4. A. Einstein, "Theorie der Opaleszenz von homogenen Flüssigkeiten und Flüssigkeitsgemischen in der Nähe des kritischen Zustandes," *Annalen der Physik* 338, 1275–1298 (1910). https://doi.org/10.1002/andp.19103381612
5. G. S. Smith, "Human color vision and the unsaturated blue color of the daytime sky," *American Journal of Physics* 73, 590–597 (2005). https://doi.org/10.1119/1.1858479
6. E. O. Hulburt, "Explanation of the brightness and color of the sky, particularly the twilight sky," *JOSA* 43, 113 (1953). https://doi.org/10.1364/JOSA.43.000113
7. F. Kasten & A. T. Young, "Revised optical air mass tables and approximation formula," *Applied Optics* 28, 4735 (1989). https://doi.org/10.1364/AO.28.004735
8. A. Bucholtz, "Rayleigh-scattering calculations for the terrestrial atmosphere," *Applied Optics* 34, 2765 (1995). https://doi.org/10.1364/AO.34.002765
9. J. E. Hansen & L. D. Travis, "Light scattering in planetary atmospheres," *Space Science Reviews* 16, 527–610 (1974). https://doi.org/10.1007/BF00168069
10. T. Nishita, T. Sirai, K. Tadamura & E. Nakamae, "Display of the earth taking into account atmospheric scattering," *SIGGRAPH '93*, 175–182 (1993). https://doi.org/10.1145/166117.166140
11. C. Wyman, P.-P. Sloan & P. Shirley, "Simple analytic approximations to the CIE XYZ color matching functions," *JCGT* 2(2) (2013). https://jcgt.org/published/0002/02/01/
12. C. L. Braun & S. N. Smirnov, "Why is water blue?," *Journal of Chemical Education* 70, 612 (1993). https://doi.org/10.1021/ed070p612
13. S. Hillaire, "A scalable and production ready sky and atmosphere rendering technique," *Computer Graphics Forum* 39(4), 13–22 (2020). https://doi.org/10.1111/cgf.14050
14. NASA/JPL-Caltech/MSSS/Texas A&M, "Sunset in Mars' Gale Crater," PIA19400 (2015). https://photojournal.jpl.nasa.gov/catalog/PIA19400
15. G. J. Symons (ed.), *The Eruption of Krakatoa and Subsequent Phenomena*, Report of the Krakatoa Committee of the Royal Society (1888).
