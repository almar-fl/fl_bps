Vue.filter("formatNumber", function (value) {
    return numeral(value).format("0,0.00"); // displaying other groupings/separators is possible, look at the docs
});

Vue.filter("formatNoDecimal", function (value) {
    return numeral(value).format("0,0");
});

Vue.prototype.$format = function (val) {

    return val.format(2);
}
Vue.prototype.moment = moment;

Vue.component('search-input', {
    props: ['searchterm'],
    template: `<div class="input-group no-border"><input class=form-control placeholder=Search... v-bind:searchterm=searchterm v-on:input="$emit('input', $event.target.value)"><div class=input-group-append v-on:click='$emit("search")'><div class=input-group-text><i class="nc-icon nc-zoom-split"></i></div></div></div>`
});
Vue.component('row-selector', {
    props: ['noofrows'],
    data: function () {
        return {
            options: []
        }
    },
    template: `<select class="form-control" v-bind:noofrows="noofrows" v-on:input="event => { $emit('input', event.target.value) }"><option v-for="item in options" :value="item">{{ item }}</option></select>`,
    methods: {
        GetConfig: function () {

            axios.get('../../api/Administration/GetAppConfigByCode?code=TABLE_ROW_COUNT_LIST')
                .then(response => {
                    if (response.data != undefined && response.data != null) {

                        this.options = response.data.Value.split(',');
                    }
                });
        }
    },
    mounted: function () {
        this.GetConfig();
    }

});
Vue.component('table-pagination', {
    props: ['totalrows', 'noofrows', 'pageindex'],
    data: function () {
        return {
            pages: []
        }
    },
    template: `<ul class="pagination float-right mt-3" id="pagination"><li class="page-item pointer" v-for="(item, key ,index) in pages" v-if="item  === 0"><a class="page-link" v-on:click="$emit('page-click', 0)" v-on:click.prevent>FIRST</a></li><li class="page-item pointer" v-on:click="$emit('next-page', false)" v-bind:class="{disabled : pageindex === 0}"><a class="page-link" aria-label="Previous" v-on:click.prevent><span aria-hidden="true"><i class="fa fa-angle-double-left" aria-hidden="true"></i></span></a></li><li class="page-item pointer" v-for="(item, key ,index) in pages" v-bind:class="{ active: item == pageindex }" v-show="item == pageindex"><a class="page-link" v-on:click="$emit('page-click', item)" v-on:click.prevent v-if="item != last">{{item + 1}} of {{last + 1}}</a><a class="page-link" v-on:click="$emit('page-click', item)" v-on:click.prevent v-if="item == last">{{item + 1}} of {{last + 1}}</a></li><li class="page-item pointer" v-on:click="$emit('next-page', true)" v-bind:class="{disabled : pageindex === last}"><a class="page-link" aria-label="Next" v-on:click.prevent><span aria-hidden="true"><i class="fa fa-angle-double-right" aria-hidden="true"></i></span></a></li><li class="page-item pointer" v-for="(item, key ,index) in pages" v-if="item === last"><a class="page-link" v-on:click="$emit('page-click', last)" v-on:click.prevent>LAST</a></li></ul>`,

    watch: {
        totalrows: function (val) {
            var rows = this.noofrows != undefined ? this.noofrows : 0;
            var pageVal = val <= rows ? 1 : (val / rows);
            this.pages = Array.from(Array(Math.ceil(pageVal)).keys());
        },
        pageindex: function (val) {

        },
        noofrows: function (val) {
            var rows = val != undefined ? val : 0;
            var pageVal = this.totalrows <= rows ? 1 : (this.totalrows / rows);
            this.pages = Array.from(Array(Math.ceil(pageVal)).keys());
        }
    },
    computed: {
        last: function () {
            return Object.keys(this.pages).length - 1;
        }
    },
    mounted: function () {
        this.pageindex = 0;
        this.pages = [0]
    }

});

var AppNotifier = function () {
    var self = this;
    self.Show = function (type, header, message) {
        var messages = '';

        if (Array.isArray(message)) {
            $.each(message, function (index, value) {
                messages = messages + value + "<br />";
            });
            messages = messages;

        }

        if (type == 'success') {
            $.notify({
                icon: 'nc-icon nc-check-2',
                message: messages

            },
                {
                    type: 'success',
                    timer: 4000,
                    placement: {
                        from: 'top',
                        align: 'right'
                    }
                });
        }
        else if (type == 'warning') {
            $.notify({
                icon: 'nc-icon nc-alert-circle-i',
                message: messages

            },
                {
                    type: 'warning',
                    timer: 4000,
                    placement: {
                        from: 'top',
                        align: 'right'
                    }
                });
        }
        else if (type == 'primary') {
            $.notify({
                icon: 'nc-icon nc-bell-55',
                message: messages

            },
                {
                    type: 'primary',
                    timer: 4000,
                    placement: {
                        from: 'top',
                        align: 'right'
                    }
                });
        }
        else {
            $.notify({
                icon: 'nc-icon nc-simple-remove',
                message: messages

            },
                {
                    type: 'danger',
                    timer: 4000,
                    placement: {
                        from: 'top',
                        align: 'right'
                    }
                });
        }
    };
};

var appNotifier = new AppNotifier();