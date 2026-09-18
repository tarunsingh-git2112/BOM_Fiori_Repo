sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "ztramreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, Uploader) {
        "use strict";

        var that, edit, stDate, endDate, sPernr, sReqId, sLoginPernr, sOthersPernr, LocationFrom, LocationFrom1, LocationTo, LocationTo1, RequestHeaderMDL, LocationMDL, TourTypeMDL, RequestDetailsMDL, oServiceModel, oModel, excelContent, oModelData, SubTourTypeMDL, TourType, DeputationDetailsMDL;

        return BaseController.extend("ztramreq.controller.CreateRequest", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Accept",
                                    visible: "{oGlobalModel>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Update",
                                    type: "Default",
                                    visible: "{oGlobalModel>/UpdateVisible}",
                                    press: this.onPressUpdate.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{oGlobalModel>/CancelVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('CreateRequest').attachPatternMatched(this._onObjectMatched, this);

            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("Request");
            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },


            _onObjectMatched: function (oEvent) {
                that = this;

                ["idTourType", "idSubTourType"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                RequestHeaderMDL = new JSONModel([]);
                this.getView().setModel(RequestHeaderMDL, "RequestHeaderMDL");

                LocationMDL = new JSONModel([]);
                this.getView().setModel(LocationMDL, "LocationMDL");

                TourTypeMDL = new JSONModel([]);
                this.getView().setModel(TourTypeMDL, "TourTypeMDL");

                SubTourTypeMDL = new JSONModel([]);
                this.getView().setModel(SubTourTypeMDL, "SubTourTypeMDL");

                DeputationDetailsMDL = new JSONModel([]);
                this.getView().setModel(DeputationDetailsMDL, "DeputationDetailsMDL");

                RequestDetailsMDL = new JSONModel([]);
                this.getView().setModel(RequestDetailsMDL, "RequestDetailsMDL");

                var obj = {
                    "Attachments": []
                };
                oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                sPernr = oEvent.getParameter('arguments').objectId;
                sLoginPernr = oEvent.getParameter('arguments').lpf;
                // sPernr = "";
                sOthersPernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {

                    success: (that._fGetRequestHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

                //Set MinDate for StartDate to 6 months from today
                var subMonths = -6;
                var minStartDate = new Date();
                var d = minStartDate.getDate();
                minStartDate.setMonth(minStartDate.getMonth() + subMonths);
                if (minStartDate.getDate() != d) {
                    minStartDate.setDate(0);
                }

                this.getView().getModel("oGlobalModel").setProperty("/minStartDate", minStartDate);

                this.getView().byId("idExitFull").setVisible(false);
                this.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", false);

                this.getView().byId("idSubTourTypeText").setVisible(false);
                this.getView().byId("idSubTourType").setVisible(false);

                var reqid = this.getView().getModel("oGlobalModel").getProperty("/Reqid");
                edit = this.getView().getModel("oGlobalModel").getProperty("/Editable");
                if (reqid !== "" && edit === false) {
                    var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/TourRequestSet(Reqid='" + reqid + "',Pernr='" + sPernr + "')", {
                        urlParameters: {
                            "$expand": "Attachment"
                        },
                        success: (that._fGetRequestDetailsSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fGetRequestHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RequestHeaderMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF = that.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("RequestHeaderMDL").setProperty("/Pernr", HeaderPF);

                that._getTourType();
                that._getLocation();
            },

            _fGetRequestDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RequestDetailsMDL").setData(oData);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", oData.DepReqid);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", oData.DepStartDate);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", oData.DepEndDate);

                if (oData.Kzrea == "A" || oData.Kzrea == "E") {
                    that.getView().byId("idSubTourTypeText").setVisible(true);
                    that.getView().byId("idSubTourType").setVisible(true);
                    // that._getSubTourType();
                }

                if (oData.Kzrea == "D") {
                    that.getView().byId("idDep").setVisible(true);
                    that.getView().byId("idDepID").setVisible(true);
                    that.getView().byId("idDepStDt").setVisible(true);
                    that.getView().byId("idDepDateFrom").setVisible(true);
                    // that.getView().byId("idDepTimeFrom").setVisible(true);
                    that.getView().byId("idDepEndDt").setVisible(true);
                    that.getView().byId("idDepDateTo").setVisible(true);
                    // that.getView().byId("idDepTimeTo").setVisible(true);
                }

                that.getView().getModel("ProjectData").setData(oData);
                that.getView().getModel("ProjectData").updateBindings();

                var reqid = that.getView().getModel("RequestDetailsMDL").getProperty("/Reqid");
                var editcount = that.getView().getModel("RequestDetailsMDL").getProperty("/Edited");
                if (reqid !== "" && editcount === false) {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", true);
                    that.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", false);
                }
                else {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", false);
                }

            },

            _getTourType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Tour"));

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetTourTypeSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetTourTypeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("TourTypeMDL").setData(oData.results);
            },

            onChangeTourType: function () {
                TourType = that.getView().getModel("RequestDetailsMDL").getProperty("/Kzrea");
                if (TourType == "A" || TourType == "E") {
                    that.getView().byId("idSubTourTypeText").setVisible(true);
                    that.getView().byId("idSubTourType").setVisible(true);
                    that._getSubTourType();
                }
                else {
                    that.getView().byId("idSubTourTypeText").setVisible(false);
                    that.getView().byId("idSubTourType").setVisible(false);
                }
                if (TourType == "D") {
                    that.getView().byId("idDep").setVisible(true);
                    that.getView().byId("idDepID").setVisible(true);
                    that.getView().byId("idDepStDt").setVisible(true);
                    that.getView().byId("idDepDateFrom").setVisible(true);
                    // that.getView().byId("idDepTimeFrom").setVisible(true);
                    that.getView().byId("idDepEndDt").setVisible(true);
                    that.getView().byId("idDepDateTo").setVisible(true);
                    // that.getView().byId("idDepTimeTo").setVisible(true);
                }
                else {
                    that.getView().byId("idDep").setVisible(false);
                    that.getView().byId("idDepID").setVisible(false);
                    that.getView().byId("idDepStDt").setVisible(false);
                    that.getView().byId("idDepDateFrom").setVisible(false);
                    // that.getView().byId("idDepTimeFrom").setVisible(false);
                    that.getView().byId("idDepEndDt").setVisible(false);
                    that.getView().byId("idDepDateTo").setVisible(false);
                    // that.getView().byId("idDepTimeTo").setVisible(false);
                }
            },

            _getSubTourType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                var Kzrea = that.getView().getModel("RequestDetailsMDL").getProperty("/Kzrea");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "SubType"));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetSubTourTypeSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetSubTourTypeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("SubTourTypeMDL").setData(oData.results);
            },

            _getLocation: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Location"));

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetLocationSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLocationSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LocationMDL").setData(oData.results);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("oGlobalModel").setProperty("/SubmitEnable", false);

                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            onChangeStartDate: function () {

                if (this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate") > this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate")) {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/EndDate", '');
                }

                if (this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate") > this.getView().getModel("RequestDetailsMDL").getProperty("/OfficeResumeDate")) {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/OfficeResumeDate", '');
                }

                this.getView().getModel("RequestDetailsMDL").setProperty("/minEndDate", this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate"));

                if (this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate") == '') {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/minOffResumeDate", this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate"));
                } else {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/minOffResumeDate", this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate"));
                }


                // this.getView().getModel("RequestDetailsMDL").setProperty("/OfficeResumeDate", '');
                // stDate = this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate");
                // if (this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate")) {
                //     endDate = this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate");
                //     if (stDate <= endDate) {
                //         this.getView().getModel("RequestDetailsMDL").setProperty("/StartDate", stDate);
                //     } else {
                //         sap.m.MessageBox.warning("Start Date should always be lesser than End Date", {
                //             title: "Informtion",
                //             actions: [MessageBox.Action.OK],
                //             emphasizedAction: sap.m.MessageBox.Action.OK,
                //             onClose: function (oAction) {
                //                 if (oAction === "OK") {
                //                     that.getView().getModel("RequestDetailsMDL").setProperty("/StartDate", '');
                //                     sVal.setValue('');
                //                 }
                //             }
                //         });
                //     }
                // }

            },

            onChangeEndDate: function () {

                if (this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate") > this.getView().getModel("RequestDetailsMDL").getProperty("/OfficeResumeDate")) {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/OfficeResumeDate", '');
                }
                this.getView().getModel("RequestDetailsMDL").setProperty("/minOffResumeDate", this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate"));

                if (TourType == "D") {
                    this.getDeputation();
                }
                // endDate = this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate");
                // if (this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate")) {
                //     stDate = this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate");
                //     if (endDate >= stDate) {
                //         this.getView().getModel("RequestDetailsMDL").setProperty("/EndDate", endDate);
                //     } else {
                //         sap.m.MessageBox.warning("End Date should always be greater than Start Date", {
                //             title: "Informtion",
                //             actions: [MessageBox.Action.OK],
                //             emphasizedAction: sap.m.MessageBox.Action.OK,
                //             onClose: function (oAction) {
                //                 if (oAction === "OK") {
                //                     that.getView().getModel("RequestDetailsMDL").setProperty("/EndDate", '');
                //                     sVal.setValue('');
                //                 }
                //             }
                //         });
                //     }
                //     this.getView().getModel("RequestDetailsMDL").setProperty("/minDate", endDate);
                // }

                // var myCurrentDate = endDate;
                // var myminDate = new Date(myCurrentDate);
                // myminDate.setDate(myminDate.getDate() + 1);
                // this.getView().getModel("RequestDetailsMDL").setProperty("/minDate", myminDate);
            },

            getDeputation: function () {
                var StDt = this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate");
                var EndDt = this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate");

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "DEPUTATION"));
                aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("Date1", sap.ui.model.FilterOperator.EQ, StDt));
                aFilters.push(new sap.ui.model.Filter("Date2", sap.ui.model.FilterOperator.EQ, EndDt));

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetDepDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetDepDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", oData.results[0].Date1);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", oData.results[0].Date2);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", oData.results[0].Key);

            },

            onChangeLocationFrom: function () {
                LocationFrom = this.getView().byId("idFromLocation").getValue();
                LocationFrom1 = LocationFrom.toUpperCase();
                this.getView().byId("idFromLocation").setValue(LocationFrom1);
                // this.getView().byId("idFromLocation").setValue(this.getView().byId("idFromLocation").getValue().toUpperCase());
                // if (LocationFrom === "Others" || LocationFrom === "OTHERS") {
                //     this.getView().byId("idFromOtherLocation").setVisible(true);
                // }
                // else {
                //     this.getView().byId("idFromOtherLocation").setVisible(false);
                // }
            },

            onChangeLocationTo: function () {
                LocationTo = this.getView().byId("idToLocation").getValue();
                LocationTo1 = LocationTo.toUpperCase();
                this.getView().byId("idToLocation").setValue(LocationTo1);
                // this.getView().byId("idToLocation").setValue(this.getView().byId("idToLocation").getValue().toUpperCase());
                // if (LocationTo === "Others" || LocationTo === "OTHERS") {
                //     this.getView().byId("idToOtherLocation").setVisible(true);
                // }
                // else {
                //     this.getView().byId("idToOtherLocation").setVisible(false);
                // }
            },

            onChangeDist: function (oEvt) {
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ApprxDist = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                if (regex.test(this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance")) &&
                    (ApprxDist && Number(ApprxDist) > 0)) {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                } else {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/ApproxDistanceVs", "Error");
                    sap.m.MessageBox.warning("Please enter valid Approximate Distance", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
                // var ApprxDist = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                // if (!(ApprxDist && Number(ApprxDist) > 0)) {
                //     var msg1 = "Approximate Distance cannot be zero";
                //     MessageBox.warning(msg1, {
                //         title: "Information"
                //     });
                //     // ValidateFlag = true;
                //     return false;
                // }
            },

            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }

            },

            onFileDeleted: function (oEvent) {
                // MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name!");
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    // if (ftype === "image/jpeg") {
                    //     ftype1 = ".JPG";
                    // } else if (ftype === "application/kswps") {
                    //     ftype1 = ".PDF";
                    // } else {
                    //     ftype1 = ftype;
                    // }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            FileName: fname.toString(),
                            MimeType: ftype.toString(),
                            Value: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        oModelData.Attachments = []; // not allowing multiple file upload
                        oModelData.Attachments.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            base64ToBlob: function (base64, type) {
                const binStr = atob(base64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                return new Blob([arr], { type: type });
            },

            onattachItemOpen: function (oEvent) {
                // var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                // window.open(obj.URI);
                var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                if (obj.__metadata) {
                    var Media = obj.__metadata.media_src;
                    var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                    window.open(sMedia);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            onDeleteFileItem: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                if (oModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < oModel.oData.Attachment.results.length; i++) {
                        if (oModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            oModel.oData.Attachment.results.splice(i, 1);
                        }
                    }
                }
                oModel.refresh();
                oModel.updateBindings();
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            resetPageData: function () {
                // sReqId = "";

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {
                    //OtherPerrn case

                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {

                        success: (that._fGetRequestHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {

                        success: (that._fGetRequestHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
            },

            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = false;
                var errMsg, label, label1;
                var msg = "Please enter all mandatory fields to submit the request: ";
                var arr = {};

                if (TourType == "A" || TourType == "E") {
                    arr = [
                        "idTourType",
                        "idDateFrom",
                        "idDateTo",
                        "idFromLocation",
                        "idToLocation",
                        "idApprxDist",
                        "idOfficeResumeDate",
                        "idSubTourType",
                        // "UploadCollection",
                    ];
                } else {
                    arr = [
                        "idTourType",
                        "idDateFrom",
                        "idDateTo",
                        "idFromLocation",
                        "idToLocation",
                        "idApprxDist",
                        "idOfficeResumeDate",
                        // "UploadCollection",
                    ];
                }
                for (let i = 0; i < arr.length; i++) {
                    var item = arr[i];
                    // if (item == "UploadCollection") {
                    //     var oUploadCollection = this.getView().byId("UploadCollection"),
                    //         AttLength = oUploadCollection.getItems().length;
                    //     if (AttLength == 0) {
                    //         label = 'Document'
                    //         if (errMsg == undefined || errMsg == "") {
                    //             errMsg = " <li> " + label + " </li> ";
                    //         } else {
                    //             errMsg = errMsg + " <li> " + label + " </li> ";
                    //         }
                    //          ValidateFlag = true;
                    //     }
                    // }
                    // else {
                    if (that.getView().byId(item).getValue() == null ||
                        that.getView().byId(item).getValue() == "") {

                        that.getView().byId(item).setValueState("Error");
                        // var label,errMsg;
                        switch (item) {
                            case 'idTourType':
                                label = 'Tour Type'
                                break;
                            case 'idDateFrom':
                                label = 'Form Date'
                                break;
                            case 'idDateTo':
                                label = 'To Date'
                                break;
                            case 'idFromLocation':
                                label = 'From Location'
                                break;
                            case 'idFromOtherLocation':
                                label = 'From Other Location'
                                break;
                            case 'idToLocation':
                                label = 'To Location'
                                break;
                            case 'idApprxDist':
                                label = 'Approximate Distance'
                                break;
                            case 'idOfficeResumeDate':
                                label = 'Office Resume Date'
                                break;
                            case 'idSubTourType':
                                label = 'Sub Tour type'
                                break;
                            default:
                                break;
                        }
                        if (errMsg == undefined || errMsg == "") {
                            errMsg = " <li> " + label + " </li> ";
                        } else {
                            errMsg = errMsg + " <li> " + label + " </li> ";
                        }
                        ValidateFlag = true;
                        // return false;
                    }

                    // }

                }

                if (ValidateFlag === true) {
                    sap.m.MessageBox.error(msg, {
                        title: "Error",
                        details: '<p><strong></strong></p>\n' +
                            '<ul>' + errMsg +
                            '</ul>',
                    });
                    return false;
                } else {
                    return true;
                }
            },

            // Submit Button
            onPressSubmit: function () {

                // validate Create Request form
                if (this.onCreateReqValidate()) {

                    that.getView().getModel("oGlobalModel").setProperty("/SubmitEnable", false);
                    var RequestData = {};

                    //Req ID
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (sOthersPernr !== "") { //otherPernr
                        sReqId = "TV" + oDatTime + sOthersPernr.substring(3);
                    } else { //pernr
                        sReqId = "TV" + oDatTime + sPernr.substring(3);
                    }

                    //Header Data
                    RequestData.Reqid = sReqId;
                    RequestData.Status = "S";
                    // RequestData.Pernr = sPernr;
                    // RequestData.RequestingPernr = sOthersPernr;
                    RequestData.Pernr = this.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
                    RequestData.LoginPernr = sLoginPernr;
                    RequestData.Kzrea = this.getView().getModel("RequestDetailsMDL").getProperty("/Kzrea");
                    RequestData.Retxt = this.getView().getModel("RequestDetailsMDL").getProperty("/Retxt");
                    if (this.getView().getModel("RequestDetailsMDL").getProperty("/Subty") == undefined ||
                        this.getView().getModel("RequestDetailsMDL").getProperty("/Subty") == null) {
                        this.getView().getModel("RequestDetailsMDL").setProperty("/Subty", "");
                        RequestData.Subty = this.getView().getModel("RequestDetailsMDL").getProperty("/Subty");
                    }
                    else {
                        RequestData.Subty = this.getView().getModel("RequestDetailsMDL").getProperty("/Subty");
                    }
                    if (this.getView().getModel("RequestDetailsMDL").getProperty("/Stext") == undefined ||
                        this.getView().getModel("RequestDetailsMDL").getProperty("/Stext") == null) {
                        this.getView().getModel("RequestDetailsMDL").setProperty("/Stext", "");
                        RequestData.Stext = this.getView().getModel("RequestDetailsMDL").getProperty("/Stext");
                    }
                    else {
                        RequestData.Stext = this.getView().getModel("RequestDetailsMDL").getProperty("/Stext");
                    }
                    RequestData.StartDate = this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate");
                    RequestData.EndDate = this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate");
                    RequestData.StartTime = this.getView().getModel("RequestDetailsMDL").getProperty("/StartTime");
                    RequestData.EndTime = this.getView().getModel("RequestDetailsMDL").getProperty("/EndTime");
                    RequestData.FromLocation = this.getView().getModel("RequestDetailsMDL").getProperty("/FromLocation");
                    // RequestData.OthersFromLoc = this.getView().getModel("RequestDetailsMDL").getProperty("/OthersFromLoc");
                    RequestData.ToLocation = this.getView().getModel("RequestDetailsMDL").getProperty("/ToLocation");
                    // RequestData.OthersToLoc = this.getView().getModel("RequestDetailsMDL").getProperty("/OthersToLoc");
                    RequestData.ApproxDistance = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                    RequestData.OfficeResumeDate = this.getView().getModel("RequestDetailsMDL").getProperty("/OfficeResumeDate");
                    RequestData.ReqComments = this.getView().getModel("RequestDetailsMDL").getProperty("/ReqComments");
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid") == undefined) {
                        RequestData.DepReqid = "";
                    } else {
                        RequestData.DepReqid = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate") == undefined) {
                        RequestData.DepStartDate = null;
                    } else {
                        RequestData.DepStartDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate") == undefined) {
                        RequestData.DepEndDate = null;
                    } else {
                        RequestData.DepEndDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate");
                    }
                    RequestData.Attachment = [];

                    //Attachments
                    var oUploadCollection = this.getView().byId("UploadCollection"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength > 0) {
                        var oModel = this.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        var aFinalAttachArray = [];
                        var aAttachObj = {
                            Pernr: sPernr,
                            Reqid: sReqId,
                            FileName: oModelData.Attachments[0].FileName,
                            MimeType: oModelData.Attachments[0].MimeType,
                            Value: oModelData.Attachments[0].Value
                        };
                        aFinalAttachArray.push(aAttachObj);

                        RequestData.Attachment = aFinalAttachArray;
                    }

                    var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/TourRequestSet", RequestData, {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });


                }

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission
                                that.getOwnerComponent().getRouter().navTo("Request");
                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend!", {
                        title: "Error"
                    });
                }

            },

            onPressEdit: function () {
                this.getView().getModel("oGlobalModel").setProperty("/Editable", true)
                that.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", false)
                that._getTourType();
                that._getLocation();
            },

            // Update 
            onPressUpdate: function () {

                // validate Create Request form
                if (this.onCreateReqValidate()) {

                    // that.getView().getModel("oGlobalModel").setProperty("/UpdateEnable", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/EditEnable", false);

                    var RequestData_Update = {};
                    sReqId = this.getView().getModel("RequestDetailsMDL").getProperty("/Reqid");
                    //Header Data
                    RequestData_Update.Reqid = this.getView().getModel("RequestDetailsMDL").getProperty("/Reqid");
                    RequestData_Update.Status = "U";
                    // RequestData_Update.Pernr = sPernr;
                    // RequestData_Update.RequestingPernr = sOthersPernr;
                    RequestData_Update.Pernr = this.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
                    RequestData_Update.LoginPernr = sLoginPernr;
                    RequestData_Update.Kzrea = this.getView().getModel("RequestDetailsMDL").getProperty("/Kzrea");
                    RequestData_Update.Retxt = this.getView().getModel("RequestDetailsMDL").getProperty("/Retxt");
                    if (this.getView().getModel("RequestDetailsMDL").getProperty("/Subty") == undefined ||
                        this.getView().getModel("RequestDetailsMDL").getProperty("/Subty") == null) {
                        this.getView().getModel("RequestDetailsMDL").setProperty("/Subty", "");
                        RequestData_Update.Subty = this.getView().getModel("RequestDetailsMDL").getProperty("/Subty");
                    }
                    else {
                        RequestData_Update.Subty = this.getView().getModel("RequestDetailsMDL").getProperty("/Subty");
                    }
                    if (this.getView().getModel("RequestDetailsMDL").getProperty("/Stext") == undefined ||
                        this.getView().getModel("RequestDetailsMDL").getProperty("/Stext") == null) {
                        this.getView().getModel("RequestDetailsMDL").setProperty("/Stext", "");
                        RequestData_Update.Stext = this.getView().getModel("RequestDetailsMDL").getProperty("/Stext");
                    }
                    else {
                        RequestData_Update.Stext = this.getView().getModel("RequestDetailsMDL").getProperty("/Stext");
                    }
                    RequestData_Update.StartDate = this.getView().getModel("RequestDetailsMDL").getProperty("/StartDate");
                    RequestData_Update.EndDate = this.getView().getModel("RequestDetailsMDL").getProperty("/EndDate");
                    RequestData_Update.StartTime = this.getView().getModel("RequestDetailsMDL").getProperty("/StartTime");
                    RequestData_Update.EndTime = this.getView().getModel("RequestDetailsMDL").getProperty("/EndTime");
                    RequestData_Update.FromLocation = this.getView().getModel("RequestDetailsMDL").getProperty("/FromLocation");
                    // RequestData_Update.OthersFromLoc = this.getView().getModel("RequestDetailsMDL").getProperty("/OthersFromLoc");
                    RequestData_Update.ToLocation = this.getView().getModel("RequestDetailsMDL").getProperty("/ToLocation");
                    // RequestData_Update.OthersToLoc = this.getView().getModel("RequestDetailsMDL").getProperty("/OthersToLoc");
                    RequestData_Update.ApproxDistance = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                    RequestData_Update.OfficeResumeDate = this.getView().getModel("RequestDetailsMDL").getProperty("/OfficeResumeDate");
                    RequestData_Update.ReqComments = this.getView().getModel("RequestDetailsMDL").getProperty("/ReqComments");
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid") == undefined) {
                        RequestData_Update.DepReqid = "";
                    } else {
                        RequestData_Update.DepReqid = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate") == undefined) {
                        RequestData_Update.DepStartDate = null;
                    } else {
                        RequestData_Update.DepStartDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate") == undefined) {
                        RequestData_Update.DepEndDate = null;
                    } else {
                        RequestData_Update.DepEndDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate");
                    }
                    RequestData_Update.Attachment = [];

                    //Attachments
                    var oUploadCollection = this.getView().byId("UploadCollection"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength > 0) {
                        var oModel = this.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        if (oModelData.Attachment.results.length == 1) {
                            var aFinalAttachArray = [];
                            var aAttachObj = {
                                Pernr: RequestData_Update.Pernr,
                                Reqid: RequestData_Update.Reqid,
                                FileName: oModelData.Attachment.results[0].FileName,
                                MimeType: oModelData.Attachment.results[0].MimeType,
                                Value: oModelData.Attachment.results[0].Value
                            };
                            aFinalAttachArray.push(aAttachObj);

                            RequestData_Update.Attachment = aFinalAttachArray;
                        }
                        else if (oModelData.Attachments.length == 1) {
                            var aFinalAttachArray = [];
                            var aAttachObj = {
                                Pernr: RequestData_Update.Pernr,
                                Reqid: RequestData_Update.Reqid,
                                FileName: oModelData.Attachments[0].FileName,
                                MimeType: oModelData.Attachments[0].MimeType,
                                Value: oModelData.Attachments[0].Value
                            };
                            aFinalAttachArray.push(aAttachObj);

                            RequestData_Update.Attachment = aFinalAttachArray
                        }
                    }

                    var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/TourRequestSet", RequestData_Update, {
                        success: jQuery.proxy(this._fupdateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });

                }

            },

            _fupdateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/UpdateEnable", true);

                if (response.statusCode == "201") {

                    sap.m.MessageBox.success("Request: " + sReqId + " updated and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission
                                that.getOwnerComponent().getRouter().navTo("Request");
                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend!", {
                        title: "Error"
                    });
                }

            },

            //cancel button
            onPressCancel: function () {
                this.getView().getModel("RequestDetailsMDL").setProperty("/Retxt", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/StartDate", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/StartTime", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/EndTime", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", null);
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", null);
                this.getView().getModel("RequestDetailsMDL").setProperty("/FromLocation", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/ToLocation", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/ApproxDistance", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/OfficeResumeDate", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/ReqComments", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

                this.getView().getModel("RequestDetailsMDL").setProperty("/EndDate", "");
                this.getView().getModel("RequestDetailsMDL").setProperty("/OfficeResumeDate", "");
            }

        });
    });
