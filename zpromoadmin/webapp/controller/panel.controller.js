sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
],


    function (Controller, JSONModel, MessageBox, MessageToast) {
        "use strict";
        var that, PromotionReqMDL, PromotionMultiInputEmailMDL, PromotionMultiInputMDL, PanelMDLAfterSuc, sPernr, switchUserFlag, PanelCreationModel, PanelDetails, PanelExtModel, PromotionProcess, PernrDetails, PromotionReqMDL, pDialog, aSelectedFilter, aPayload;
        return Controller.extend("zpromoadmin.controller.panel", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("salaryAdv").attachPatternMatched(this._onObjectMatched, this);


            },

            _onObjectMatched: function () {
                that = this;
                this.branch = "N"; //switchuser
                this.zone = "N";//switchuser

                this.oSF = this.getView().byId("idPernr");
                this.inpF4id = '';
                this.btAdd = '';

                var oModel = this.getOwnerComponent().getModel();
                oModel.read("/PromotionProcessSet", {
                    success: (this._fGetPromotionDetails),
                    error: (this._fnError)
                });

                PanelCreationModel = new JSONModel();
                this.getView().setModel(PanelCreationModel, "PanelCreationModel");
                PanelCreationModel.setSizeLimit("10000");

                PanelDetails = new JSONModel();
                this.getView().setModel(PanelDetails, "PanelDetails");
                PanelDetails.setSizeLimit("10000");

                PromotionProcess = new JSONModel();
                this.getView().setModel(PromotionProcess, "PromotionProcess");
                PromotionProcess.setSizeLimit("10000");

                PanelExtModel = new JSONModel();
                this.getView().setModel(PanelExtModel, "PanelExtModel");
                PanelExtModel.setSizeLimit("10000");

                PernrDetails = new JSONModel();
                this.getView().setModel(PernrDetails, "PernrDetails");
                PernrDetails.setSizeLimit("10000");


                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

                //Executive lunch Create Model
                PromotionMultiInputEmailMDL = new JSONModel();
                this.getView().setModel(PromotionMultiInputEmailMDL, "PromotionMultiInputEmailMDL");
                PromotionMultiInputEmailMDL.setSizeLimit("10000");

                PromotionMultiInputMDL = new JSONModel([]);
                this.getView().setModel(PromotionMultiInputMDL, "PromotionMultiInputMDL");
                PromotionMultiInputMDL.setSizeLimit("10000");

                //
                PanelMDLAfterSuc = new JSONModel([]);
                this.getView().setModel(PanelMDLAfterSuc, "PanelMDLAfterSuc");
                PanelMDLAfterSuc.setSizeLimit("10000");

                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);

                sPernr = "16893"; // approver


                this.handleFullScreen();
                this.getView().byId("idPernrF4").setValue("");

            },

            _fGetPernrInpDetails: function (oData) {
                that.getView().getModel("PernrDetails").setData(oData);
                that.getView().getModel("PernrDetails").refresh();
            },

            _fGetPromotionDetails: function (oData) {
                debugger;

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({

                    pattern: "dd-MM-yyyy"

                });
                for (var i = 0; i < oData.results.length; i++) {
                    oData.results[i].newEndDate = oDateTimeInstance.format(oData.results[i].PromEndDate);
                    oData.results[i].newStartDate = oDateTimeInstance.format(oData.results[i].PromStartDate);
                }
                that.getView().getModel("PromotionProcess").setData(oData);
                that.getView().getModel("PromotionProcess").refresh();
            },


            _fGetSuccess: function (oData) {
                that.getView().getModel("PromotionMultiInputMDL").setData(oData);
                that.getView().getModel("PromotionMultiInputMDL").refresh();
            },

            _fGetSuccessEmail: function (oData) {
                that.getView().getModel("PromotionMultiInputEmailMDL").setData(oData);
                that.getView().getModel("PromotionMultiInputEmailMDL").refresh();

            },


            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", false);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },



            _onValueHelp: function (oEvent) {

                debugger;
                var sValue = '',
                    aFilters = [];

                aSelectedFilter = oEvent.getSource().getId();

                var aSelectedF4 = oEvent.getSource().getId();
                if (aSelectedF4.includes("idPernrF4") == true) {
                    this.inpF4id = "idPernrF4";
                } else {
                    if (oEvent.getSource().getId().includes("idAdd") == true) {
                        this.btAdd = "X";

                    } else {
                        this.inpF4id = "idEmp";
                    }

                }


                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sValue));
                var oModel = this.getOwnerComponent().getModel();
                oModel.read("/PersonalDetailsSet", {
                    filters: aFilters,
                    async: false,
                    success: (that._fGetPernrInpDetails),
                    error: (that._fnError)
                });



                pDialog = new sap.ui.xmlfragment("zpromoadmin.Fragment.empPopup", this);

                this.getView().addDependent(pDialog);
                pDialog.open();


            },

            onPernrConfirm: function (oEvent) {
                var oItem = oEvent.getParameter("seletedItem");
                sap.ui.getCore().byId(aSelectedFilter).setValue(oItem.getTitle());
            },

            _fnError: function (error, response) {
                debugger;
                alert("No Data Found");
            },

            _onSubmit: function () {
                debugger;
                var oModel = this.getOwnerComponent().getModel();
                var oIntModel = this.getView().getModel("PanelCreationModel");
                var oExtModel = this.getView().getModel("PanelExtModel");

                var aPayload = {

                    "PanelCode": "",
                    "Action": "",
                    "PanelHeaderToInfo": []
                }

                var i = 0;


                if (oIntModel.getData().results != undefined) {
                    for (i = 0; i < oIntModel.getData().results.length; i++) {
                        aPayload.PanelHeaderToInfo.push(oIntModel.getData().results[i]);

                        if (oIntModel.getData().results[i].EmployeeName != undefined) {
                            aPayload.PanelHeaderToInfo[i].PanelName = oIntModel.getData().results[i].EmployeeName;
                            aPayload.PanelHeaderToInfo[i].PanelDesignation = oIntModel.getData().results[i].Designation;
                            aPayload.PanelHeaderToInfo[i].PanelMobile = oIntModel.getData().results[i].MobNumber;
                            aPayload.PanelHeaderToInfo[i].PanelEmail = oIntModel.getData().results[i].OfcEmailId;
                            aPayload.PanelHeaderToInfo[i].PanelBranch = oIntModel.getData().results[i].PresentBranch;
                            aPayload.PanelHeaderToInfo[i].PanelType = "INT";
                            var newStartDate = that.getView().byId("idSelect").getSelectedItem().mProperties.text;
                            var endDate = that.getView().byId("idSelect").getSelectedItem().mProperties.additionalText;
                            var startDate = newStartDate.substring(1, 10);
                            var endDate1 = endDate.substring(1, 10);
                            aPayload.PanelHeaderToInfo[i].PromStartDate = new Date(startDate);
                            aPayload.PanelHeaderToInfo[i].PromEndDate = new Date(endDate1);
                            delete aPayload.PanelHeaderToInfo[i].__metadata;
                            delete aPayload.PanelHeaderToInfo[i].EmployeeName;
                            delete aPayload.PanelHeaderToInfo[i].Designation;
                            delete aPayload.PanelHeaderToInfo[i].MobNumber;
                            delete aPayload.PanelHeaderToInfo[i].OfcEmailId;
                            delete aPayload.PanelHeaderToInfo[i].PresentBranch;
                            delete aPayload.PanelHeaderToInfo[i].PresentBranchName;
                        }
                    }
                }

                if (oExtModel.getData().results != undefined) {
                    for (var j = 0; j < oExtModel.getData().results.length; j++) {
                        aPayload.PanelHeaderToInfo.push(oExtModel.getData().results[j]);

                        if (oExtModel.getData().results[j].EmployeeName != undefined) {

                            aPayload.PanelHeaderToInfo[j + i].PanelName = oExtModel.getData().results[j].EmployeeName;
                            aPayload.PanelHeaderToInfo[j + i].PanelDesignation = oExtModel.getData().results[j].Designation;
                            aPayload.PanelHeaderToInfo[j + i].PanelMobile = oExtModel.getData().results[j].MobNumber;
                            aPayload.PanelHeaderToInfo[j + i].PanelEmail = oExtModel.getData().results[j].OfcEmailId;
                            aPayload.PanelHeaderToInfo[j + i].PanelBranch = oExtModel.getData().results[j].PresentBranch;
                            aPayload.PanelHeaderToInfo[j + i].Organisation = oExtModel.getData().results[j].Organisation;
                            aPayload.PanelHeaderToInfo[j + i].PanelType = "EXT";
                            var newStartDate = that.getView().byId("idSelect").getSelectedItem().mProperties.text;
                            var endDate = that.getView().byId("idSelect").getSelectedItem().mProperties.additionalText;
                            var startDate = newStartDate.substring(1, 10);
                            var endDate1 = endDate.substring(1, 10);
                            aPayload.PanelHeaderToInfo[j + i].PromStartDate = new Date(startDate);
                            aPayload.PanelHeaderToInfo[j + i].PromEndDate = new Date(endDate1);
                            delete aPayload.PanelHeaderToInfo[j + i].EmployeeName;
                            delete aPayload.PanelHeaderToInfo[j + i].Designation;
                            delete aPayload.PanelHeaderToInfo[j + i].MobNumber;
                            delete aPayload.PanelHeaderToInfo[j + i].OfcEmailId;
                            delete aPayload.PanelHeaderToInfo[j + i].PresentBranch;
                        }

                    }
                }


                oModel.create("/PanelHeaderSet", aPayload, {
                    success: jQuery.proxy(this._fcreateSuccessSave, this),
                    error: jQuery.proxy(this._fnError, this)
                });
            },

            _fcreateSuccessSave: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                // debugger;

                if (response.statusCode == "201") {
                    MessageBox.success("Request submitted successfully.", {
                        initialFocus: sap.m.MessageBox.Action.OK,
                    });

                    that._onObjectMatched();

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }

            },

            _onAddRow: function () {
                debugger;

                var oPanel = this.getView().getModel("PanelExtModel");
                if (oPanel.getData().results === undefined) {

                    aPayload = {
                        results: [
                            {
                                "Pernr": '',
                                "EmployeeName": '',
                                "Designation": '',
                                "PresentBranch": '',
                                "Pernr": '',
                                "MobNumber": '',
                                "OfcEmailId": ''

                            }]


                    };


                    oPanel.setData(aPayload);
                    oPanel.refresh();


                } else {

                    aPayload = {

                        "Pernr": '',
                        "EmployeeName": '',
                        "Designation": '',
                        "PresentBranch": '',
                        "Pernr": '',
                        "MobNumber": '',
                        "OfcEmailId": ''


                    };

                    oPanel.getData().results.push(aPayload);
                    oPanel.refresh();

                }


            },

            _onPanelSearch_old: function () {

                debugger;
                var oModel1 = this.getOwnerComponent().getModel();
                var filters2 = this.getView().byId("idEmp").getValue();
                if (filters2 == "") {
                    sap.m.MessageBox.error("Please Input Employee Id!", {
                        title: "Error"
                    });
                    return;

                } else {

                    var aFilters1 = [];
                    var filter1 = this.getView().byId("idPernrName").getValue();

                    if (filter1 != "") {
                        aFilters1 = (new sap.ui.model.Filter("PanelName", sap.ui.model.FilterOperator.EQ, filter1));
                    }


                    var datePicker1 = this.getView().byId("DP1").getDateValue();
                    var datePicker2 = this.getView().byId("DP2").getDateValue();

                    var PromStartDate = new Date(datePicker1);
                    var PromEndDate = new Date(datePicker2);

                    var aFilters3 = [];
                    if (PromStartDate != "Invalid Date") {
                        aFilters3 = (new sap.ui.model.Filter("PromStartDate", sap.ui.model.FilterOperator.GE, PromStartDate));

                    }

                    var aFilters4 = [];
                    if (PromEndDate != "Invalid Date") {
                        aFilters4 = (new sap.ui.model.Filter("PromEndDate", sap.ui.model.FilterOperator.LE, PromEndDate));

                    }

                    var aFilters2 = [];
                    aFilters2 = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, filters2));

                    if (filter1 == "" && (datePicker1 != "" || datePicker2 != "")) {
                        oModel1.read("/PanelInfoSet", {
                            filters: [aFilters2, aFilters3, aFilters4],
                            success: (that._fGetPanelInfo),
                            error: (that._fnError)
                        });

                    }

                    if (filter1 != "" && (datePicker1 == "" || datePicker2 == "")) {
                        oModel1.read("/PanelInfoSet", {
                            filters: [aFilters1, aFilters2],
                            success: (that._fGetPanelInfo),
                            error: (that._fnError)
                        });
                    }

                    if (filter1 == "" && (datePicker1 == "" || datePicker2 == "")) {
                        oModel1.read("/PanelInfoSet", {
                            filters: [aFilters2],
                            success: (that._fGetPanelInfo),
                            error: (that._fnError)
                        });

                    }

                    if (filter1 != "" && (datePicker1 != "" || datePicker2 != "")) {
                        oModel1.read("/PanelInfoSet", {
                            filters: [aFilters1, aFilters2, aFilters3, aFilters4],
                            success: (that._fGetPanelInfo),
                            error: (that._fnError)
                        });
                    }

                }

            },

            _onPanelSearch: function () {

                debugger;
                var oModel1 = this.getOwnerComponent().getModel();
                var filters2 = this.getView().byId("idEmp").getValue();

                var aFilters1 = [];
                var filter1 = this.getView().byId("idPernrName").getValue();

                var datePicker1 = this.getView().byId("DP1").getDateValue();
                var datePicker2 = this.getView().byId("DP2").getDateValue();

                var PromStartDate = new Date(datePicker1);
                var PromEndDate = new Date(datePicker2);

                if (PromStartDate == "Invalid Date" || PromEndDate == "Invalid Date") {
                    sap.m.MessageBox.error("Please enter Date range !", {
                        title: "Error"
                    });
                    return;
                }

                if (filter1 != "") {
                    aFilters1 = (new sap.ui.model.Filter("PanelName", sap.ui.model.FilterOperator.Contains, filter1));
                }

                var aFilters3 = [];
                if (PromStartDate != "Invalid Date") {
                    aFilters3 = (new sap.ui.model.Filter("PromStartDate", sap.ui.model.FilterOperator.GE, PromStartDate));
                }

                var aFilters4 = [];
                if (PromEndDate != "Invalid Date") {
                    aFilters4 = (new sap.ui.model.Filter("PromEndDate", sap.ui.model.FilterOperator.LE, PromEndDate));
                }

                var aFilters2 = [];
                if (filters2 != "") {
                    aFilters2 = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, filters2));
                }


                if (filter1 != "" && filters2 != "") {

                    oModel1.read("/PanelInfoSet", {
                        filters: [aFilters2, aFilters1, aFilters3, aFilters4],
                        success: (that._fGetPanelInfo),
                        error: (that._fnError)
                    });
                } else if (filter1 == "" && filters2 != "") {

                    oModel1.read("/PanelInfoSet", {
                        filters: [aFilters2, aFilters3, aFilters4],
                        success: (that._fGetPanelInfo),
                        error: (that._fnError)
                    });
                }
                else if (filter1 != "" && filters2 == "") {
                    oModel1.read("/PanelInfoSet", {
                        filters: [aFilters1, aFilters3, aFilters4],
                        success: (that._fGetPanelInfo),
                        error: (that._fnError)
                    });
                } else {
                    oModel1.read("/PanelInfoSet", {
                        filters: [aFilters3, aFilters4],
                        success: (that._fGetPanelInfo),
                        error: (that._fnError)
                    });
                }


            },


            _fGetPanelInfo: function (oData) {
                that.getView().getModel("PanelDetails").setData(oData);
                that.getView().getModel("PanelDetails").refresh();

            },

            _onDelete: function (oEvent) {

                debugger;
                var oPanel = this.getView().getModel("PanelCreationModel");

                var sPath = oEvent.getSource().getParent().getBindingContext("PanelCreationModel").getPath();
                var aSplit = sPath.split('/')[2];
                oPanel.getData().results.splice(aSplit, 1);
                oPanel.refresh();
            },

            _onDelRow: function (oEvent) {
                debugger;
                var oPanel = this.getView().getModel("PanelExtModel");

                var sPath = oEvent.getSource().getParent().getBindingContext("PanelExtModel").getPath();
                var aIndex = sPath.split('/')[2];
                oPanel.getData().results.splice(aIndex, 1);
                oPanel.refresh();

            },


            _onLiveSuggest: function (oEvent) {
                debugger;
                var sValue = oEvent.getParameter("value");

                var oModel = this.getOwnerComponent().getModel();
                var aFilter = [];
                if (sValue.length >= 3) {
                    aFilter = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sValue));
                    oModel.read("/PersonalDetailsSet", {
                        filters: [aFilter],
                        success: (that._fGetPernrInpDetails),
                        error: (that._fnError)
                    });

                }
            },

            _onDialogConfirm: function (oEvent) {
                debugger;
                var oInput;

                var oSelectedItem = oEvent.getParameter("selectedItem");

                if (!oSelectedItem) {
                    oInput.resetProperty("value");
                    return;
                }

                if (this.btAdd == "X") {
                    this.btAdd = "";
                    var sPernr = oSelectedItem.getTitle();

                    var oModel = this.getOwnerComponent().getModel();
                    oModel.read("/PersonalDetailsSet(Pernr='" + sPernr + "')", {

                        success: (that._fGetPernrAdd),
                        error: (that._fnError)
                    });
                }



                if (this.inpF4id == "idPernrF4") {

                    oInput = this.byId("idPernrF4");
                    oInput.setValue(oSelectedItem.getTitle());
                    var sPernr = oSelectedItem.getTitle();

                    this.inpF4id = "";

                    var oModel = this.getOwnerComponent().getModel();
                    oModel.read("/PersonalDetailsSet(Pernr='" + sPernr + "')", {

                        success: (that._fGetPernrDetails),
                        error: (that._fnError)
                    });
                } else if (this.inpF4id == "idEmp") {

                    oInput = this.byId("idEmp");
                    oInput.setValue(oSelectedItem.getTitle());
                }

            },

            _fGetPernrAdd: function (oData) {

                var oPanel = that.getView().getModel("PanelCreationModel");
                oPanel.getData().results.push(oData);
                oPanel.refresh();
            },

            _fGetPernrDetails: function (oData) {

                aPayload = {
                    results: [
                    ]

                };

                aPayload.results.push(oData);

                that.getView().getModel("PanelCreationModel").setData(aPayload);
                that.getView().getModel("PanelCreationModel").refresh();


            },

            handleValueHelpAfterSuccess: function (oEvent) {
                // create value help dialog

                that._pValueHelpDialog1 = new sap.ui.core.Fragment.load({
                    id: that.getView().getId(),
                    name: "zpromoadmin.Fragment.valueHelpMultiInputSuccess",
                    controller: that
                }).then(function (oValueHelpDialog) {
                    that.getView().addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });


                this._pValueHelpDialog1.then(function (oValueHelpDialog) {

                    // open value help dialog filtered by the input value
                    oValueHelpDialog.open();
                });

            },




            handleValueHelp: function (oEvent) {
                var sInputValue = oEvent.getSource().getValue(),
                    oView = this.getView();

                // create value help dialog
                if (!this._pValueHelpDialog) {
                    this._pValueHelpDialog = new sap.ui.core.Fragment.load({
                        id: oView.getId(),
                        name: "zpromoadmin.Fragment.valueHelpMultiInput",
                        controller: this
                    }).then(function (oValueHelpDialog) {
                        oView.addDependent(oValueHelpDialog);
                        return oValueHelpDialog;
                    });
                }

                this._pValueHelpDialog.then(function (oValueHelpDialog) {
                    // create a filter for the binding
                    oValueHelpDialog.getBinding("items").filter([new sap.ui.model.Filter(
                        "Key",
                        sap.ui.model.FilterOperator.Contains,
                        sInputValue
                    )]);
                    // open value help dialog filtered by the input value
                    oValueHelpDialog.open(sInputValue);
                });
            },

            _handleValueHelpSearch: function (evt) {
                var sValue = evt.getParameter("value");
                var oFilter = new sap.ui.model.Filter(
                    "Key",
                    sap.ui.model.FilterOperator.Contains,
                    sValue
                );
                evt.getSource().getBinding("items").filter([oFilter]);
            },

            _handleValueHelpClose: function (evt) {
                var aSelectedItems = evt.getParameter("selectedItems"),
                    oMultiInput = that.getView().byId("multiInput");

                if (aSelectedItems && aSelectedItems.length > 0) {
                    aSelectedItems.forEach(function (oItem) {
                        oMultiInput.addToken(new sap.m.Token({
                            text: oItem.getTitle()
                        }));
                    });
                }
            },

            _getDialog: function () {
                // create a fragment with dialog, and pass the selected data
                if (!that.dialog) {
                    // This fragment can be instantiated from a controller as follows:
                    that.dialog = new sap.ui.xmlfragment("zpromoadmin.Fragment.valueHelpMultiInputSuccess", that);
                    //debugger;
                }
                //debugger;
                return that.dialog;
            },

            handleValueHelpEmail: function (oEvent) {
                var sInputValue = oEvent.getSource().getValue(),
                    oView = this.getView();

                // create value help dialog
                if (!this._pValueHelpDialogEmail) {
                    this._pValueHelpDialogEmail = new sap.ui.core.Fragment.load({
                        id: oView.getId(),
                        name: "zpromoadmin.Fragment.valueHelpEmail",
                        controller: this
                    }).then(function (oValueHelpDialog) {
                        oView.addDependent(oValueHelpDialog);
                        return oValueHelpDialog;
                    });
                }

                this._pValueHelpDialogEmail.then(function (oValueHelpDialog) {
                    // create a filter for the binding
                    oValueHelpDialog.getBinding("items").filter([new sap.ui.model.Filter(
                        "Key",
                        sap.ui.model.FilterOperator.Contains,
                        sInputValue
                    )]);
                    // open value help dialog filtered by the input value
                    oValueHelpDialog.open(sInputValue);
                });
            },

            _handleValueHelpSearchEmail: function (evt) {
                var sValue = evt.getParameter("value");
                var oFilter = new sap.ui.model.Filter(
                    "Key",
                    sap.ui.model.FilterOperator.Contains,
                    sValue
                );
                evt.getSource().getBinding("items").filter([oFilter]);
            },

            _handleValueHelpCloseEmail: function (evt) {
                var aSelectedItems = evt.getParameter("selectedItems"),
                    oMultiInput = that.getView().byId("multiInputEmailId");

                if (aSelectedItems && aSelectedItems.length > 0) {
                    aSelectedItems.forEach(function (oItem) {
                        oMultiInput.addToken(new sap.m.Token({
                            text: oItem.getTitle()
                        }));
                    });
                }
            },

            _onConfirm: function () {
                MessageBox.confirm("Are you sure to confirm?");
            },

            _confirm: function () {
                MessageBox.confirm("Are you sure to confirm?");

            },

            _onChange: function (oEvent) {

                var aSelected = this.getView().byId("idExtBox").getSelected();
                if (aSelected == true) {
                    this.getView().byId("idExtPanel").setVisible(true);

                } else {
                    this.getView().byId("idExtPanel").setVisible(false);

                }


            },

            onFilterSelect: function (oEvent) {
                if (oEvent.getParameters().key == "panelInvite") {
                    var oBackEndModel = this.getOwnerComponent().getModel();

                    var aFilters = [];
                    aFilters = (new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, 'Pernr'));

                    var aFilters1 = [];
                    aFilters1 = (new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, 'ExternalEmail'));

                    oBackEndModel.read("/ValueHelpSet", {
                        filters: [aFilters],
                        success: (that._fGetSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    oBackEndModel.read("/ValueHelpSet", {
                        filters: [aFilters1],
                        success: (that._fGetSuccessEmail),
                        error: (that._fBackEndInvocationError)
                    });

                }
            },

            onPressSubmit: function (oEvent) {

                var aPayload = {
                    "PanelCode": "",
                    "Action": "E",
                    "PanelHeaderToInfo": []
                };

                var multiInput = that.getView().byId("multiInput");
                var multiInputEmailId = that.getView().byId("multiInputEmailId");

                var aTokens = multiInput.getTokens();
                for (var t = 0; t < aTokens.length; t++) {
                    aPayload.PanelHeaderToInfo[t] = {};
                    aPayload.PanelHeaderToInfo[t].PanelType = "INT";
                    aPayload.PanelHeaderToInfo[t].Pernr = aTokens[t].getProperty('text');
                    aPayload.PanelHeaderToInfo[t].Message = "";

                }

                var aTokens1 = multiInputEmailId.getTokens();
                for (var t1 = 0; t1 < aTokens1.length; t1++) {
                    aPayload.PanelHeaderToInfo[t1 + t] = {};
                    aPayload.PanelHeaderToInfo[t1 + t].PanelType = "EXT";
                    aPayload.PanelHeaderToInfo[t1 + t].PanelEmail = aTokens1[t1].getProperty('text');
                    aPayload.PanelHeaderToInfo[t1 + t].Message = "";

                }


                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/PanelHeaderSet", aPayload, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },


            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                debugger;

                if (response.statusCode == "201") {
                    //       MessageBox.success("Request submitted successfully.", {
                    //        initialFocus: sap.m.MessageBox.Action.OK,
                    //    });

                    // for(var q=0;q<response.data.PanelHeaderToInfo.results.length;q++){
                    //     response.data.PanelHeaderToInfo.results[q].header=response.data.PanelHeaderToInfo.results[q].Pernr + "" +response.data.PanelHeaderToInfo.results[q].PanelEmail;
                    // }

                    that.getView().getModel("PanelMDLAfterSuc").setData(response.data.PanelHeaderToInfo);
                    that.getView().getModel("PanelMDLAfterSuc").refresh();

                    that.handleValueHelpAfterSuccess();

                    that.getView().byId("multiInput").removeAllTokens();
                    that.getView().byId("multiInputEmailId").removeAllTokens();
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            closeDialog: function () {
                //  that._getDialog().close()
                var oBinding = oEvent.getSource().getBinding("items");
                oBinding.filter([]);

            },

            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zpromoadmin.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", "");
                this._idOpenDialogSwitchUser.open();
            },

            //Event triggered on F4 of switch pernr input is selected
            onValueHelpWithSuggestionsRequested: function (oEvent) {
                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "zpromoadmin.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                //   this.CompanyCode = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                this.CompanyCode = this.getView().byId("idSwitchPernr").getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            //Event triggered on Search is utilized in F4 help
            onSearch: function (oEvent) {
                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;
                this.CompanyCode = sValue;
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            //Event triggered on Branch checkbox is selected
            fnSelectCheckBox: function () {
                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idBranchchk").getSelected();
                if (oSelected === true) {
                    this.branch = "Y";
                } else {
                    this.branch = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            //Event triggered on Zone checkbox is selected
            fnSelectCheckBoxzone: function () {
                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
                if (oSelected === true) {
                    this.zone = "Y";
                } else {
                    this.zone = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            //Event triggered on "OK" button of f4 help dialog is pressed
            onConfirm: function (oEvent) {
                this.getView().byId("idSwitchPernr").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            //Event triggered on cancel/close of F4 Dialog is pressed
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                //  this._idOpenDialogSwitchUser.destroy();
                //  this._idOpenDialogSwitchUser = null;

            },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    //           sOthersPerrn = otherUser;
                } else {
                    MessageToast.show("Enter Employee Number");
                }

            },

            //Event triggered on Switch user Dialog OK button is triggered
            onPressOKSwitchUser: function (oEvent) {
                var otherUser = this.getView().byId("idSwitchPernr").getValue();
                if (otherUser) {
                    //Internal method to call the API and display the data.
                    this._fnDisplayOtherPernr(otherUser);
                    //clear the data and destroy the dialog
                    this.getView().byId("idSwitchPernr").setValue("");
                } else {
                    //  this._idOpenDialogSwitchUser.close();
                }
            }



        });


    });