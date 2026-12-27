FROM docker.io/library/caddy@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
COPY site/dist/ /srv/
USER 1000:1000
EXPOSE 8080
CMD ["caddy", "file-server", "--root", "/srv", "--listen", "0.0.0.0:8080"]
