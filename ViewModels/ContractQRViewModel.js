$(function () {
    var model = new Vue({
        el: '#contractQR',
        data: {
            APIURL: pscAPI,
            Projects: [],
            ProjectCode:'',
        },
        methods: {
            GetProjects: function () {
                var paNO = $('#paNO').val();
                axios.get(this.APIURL + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
                        this.Projects = response.data;
                        this.ProjectCode = paNO.substring(3, 0);
                    });
            }

        },
        mounted: function () {
            this.GetProjects();
        }
    });

})