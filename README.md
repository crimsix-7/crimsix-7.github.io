# Osama Khadim · Engineering portfolio

[View my portfolio](https://crimsix-7.github.io/) · [Experience](https://crimsix-7.github.io/#experience) · [Projects](https://crimsix-7.github.io/#projects)

I’m a computer engineering graduate from Memorial University of Newfoundland. I’ve worked on industrial controls at Rio Tinto, production software at Michelin and offshore ice detection at Memorial.

I chose the ship for the front page because the ice detection project let me work on both ends of the same system, from the sensors on the hull to the dashboard operators used at sea.

[![Portfolio home page showing the ship’s red sweep crossing an ice floe and highlighting it in green](docs/images/portfolio.jpg)](https://crimsix-7.github.io/)

## Offshore ice detection

One problem I had to solve was how to restart a device on the hull without interrupting data collection from the other sensors.

For a research project with the American Bureau of Shipping, I used ROS on a Linux-based Intel NUC to collect data from every sensor in the system. That included GPS, IMU and LiDAR readings alongside images from a GoPro and other cameras.

I built the operator dashboard in TypeScript and wrote recovery tools using ROS, Python and Bash. If a device stopped responding, operators could restart it remotely without rebooting the onboard computer.

[Try the ship illustration](https://crimsix-7.github.io/). Select a floe or one of the markers on the ship to open a field note. The red sweep illustrates detection. In the [shipboard system](https://crimsix-7.github.io/#offshore), a scan started when the camera model’s confidence score for ice exceeded a preset threshold.

## CubeSat telemetry

I designed an eight-byte packet for a simulated CubeSat as part of my [FPGA telemetry project](https://github.com/crimsix-7/fpga-telemetry-system#telemetry-packet). The [packet inspector](https://crimsix-7.github.io/#cubesat) lets you decode a sample one byte at a time.

Try selecting the fourth byte, `4E`. That’s 78 in decimal. I encoded battery voltage in tenths of a volt, so the reading is **7.8 V**.

## How I built the site

I built the site with [HTML](index.html), [CSS](styles/site.css) and [vanilla JavaScript](scripts/site.js). It runs on GitHub Pages.

To keep the sweep aligned with the ice as the page resizes, I map the pointer position and the floes to the same SVG coordinate system. The field notes also work with a keyboard.

## Run locally

With Python 3 installed, run this from the repository root.

```sh
python3 -m http.server 5500
```

Open [localhost:5500](http://localhost:5500/). There’s no build step or package installation.

[MIT license](LICENSE) · [Fonts and illustration credits](THIRD_PARTY_NOTICES.md)
