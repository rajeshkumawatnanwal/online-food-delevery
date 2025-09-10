module.exports = {
    plugins: {
        autoprefixer: {
            overrideBrowserslist: ['>1%', 'last 2 versions'],
            flexbox: 'no-2009',
        },
    },
    // suppress warnings
    silent: true,
};
