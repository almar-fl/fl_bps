$(function () {

    var model = new Vue({
        el: '#referenceTypeModel',
        data: {
            Id: 0,
            Code: '',
            Name: '',
            List: [],
            ReferenceTypeList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
            },         
        },
        methods: {
            GetReferenceType: function () {
                var model = this;

                axios.post('../../api/Administration/GetReferenceTypeListTable', model.TableFilterModel)
                    .then(response => {
                        console.log(response.data.Data);
                        this.ReferenceTypeList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetReferenceType();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetReferenceType();
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListReferenceType')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.List = response.data;
                        }
                    });
            },
            GetById: function (id) {
                axios.get('../../api/Administration/GetByReferenceTypeId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.Id = response.data.Id;

                        }
                    });
            },
            AddNew: function () {
                $('#referencetype-modal').modal()
                this.Id = 0;
                this.Code = '';
                this.Name = '';

            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetByReferenceTypeId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.Id = response.data.Id;
                            $('#referencetype-modal').modal()
                        }
                    });
            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByReferenceTypeId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    Code: this.Code,
                    Name: this.Name
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateReferenceType' : '../../api/Administration/EditReferenceType', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Reference Type Access Saving Successful' : 'Reference Type Access Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetReferenceType();
                            this.ClearValues();
                        }
                    });
            },
            ClearValues: function () {
                this.Id = 0;
                this.Code = '';
                this.Name = '';
                $('#referencetype-modal').modal('hide')
                
            }
        },
        mounted: function () {
            this.GetReferenceType()
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetReferenceType();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetReferenceType, 500);

        }
    });

})