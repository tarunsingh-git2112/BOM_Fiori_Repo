sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpromoadmin/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox) {
        "use strict";
        var that, PromotionReqMDL, switchUserFlag, ReqId, PromotionReqLocalMDL, PromotionListMDL, sPernr, sOthersPerrn;
        return BaseController.extend("zpromoadmin.controller.Grievance", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("inconvAllow").attachPatternMatched(this._onObjectMatched, this);
                // Document Num - downloadfile1 -1,
                //    downloadfile1 -2,
                //    appealRes -3,
                //    appealReplied -4
                //    HO - 6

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

            _onObjectMatched: function () {
                that = this;
                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

                //Executive lunch Create Model
                PromotionReqLocalMDL = new JSONModel();
                this.getView().setModel(PromotionReqLocalMDL, "PromotionReqLocalMDL");
                PromotionReqLocalMDL.setSizeLimit("10000");

                PromotionListMDL = new JSONModel([]);
                this.getView().setModel(PromotionListMDL, "PromotionListMDL");
                PromotionListMDL.setSizeLimit("10000");




                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //    sPernr = fnGetuser.substring(2, 7);

                sPernr = "16893"; // approver


                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                that.getView().setModel(AttachModel, "AttachModel");

                var AttachModelRep = new sap.ui.model.json.JSONModel();
                AttachModelRep.setData([]);
                that.getView().setModel(AttachModelRep, "AttachModelRep");


                // oBackEndModel.read("/HEADERSet", {
                //      filters: aFilters,
                //     success: (that._fGetExecLunchHistoryDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                this.handleFullScreen();

            },

            handleNav: function (evt) {
                var navCon = this.byId("navCon");
                var target = "p2";
                var animation = "flip";
                navCon.to(this.byId(target), animation);

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                this.per = evt.getSource().getBindingContext("PromotionListMDL").getObject().Pernr;
                this.GrvId = evt.getSource().getBindingContext("PromotionListMDL").getObject().GrievId;

                oBackEndModel.read("/GrievanceSet(Pernr='',GrievId='" + this.GrvId + "')", {
                    //   filters: [aFilters,aFilters1,aFilters2],
                    success: (that._fGetGrvUserDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            onBackNav: function () {
                var navCon = this.byId("navCon");
                navCon.back();

            },

            _fGetGrvUserDataSuccess: function (oData) {

                debugger;

                var PromotionGrvDetailsMDL = new JSONModel([]);
                that.getView().setModel(PromotionGrvDetailsMDL, "PromotionGrvDetailsMDL");
                PromotionGrvDetailsMDL.setSizeLimit("10000");
                PromotionGrvDetailsMDL.setData(oData);
                that.GrievData = oData;

                var sSimpleForm_AppealResp = that.getView().byId("SimpleForm354_resp");
                var ssSimpleForm_AppealResp = that.getView().byId("SimpleForm_AppealResp")
                var sSimpleForm_AppealSub = that.getView().byId("SimpleForm3541");

                if (oData.GreivStatus == "02") {
                    sSimpleForm_AppealResp.setVisible(true);
                    ssSimpleForm_AppealResp.setVisible(true);
                    sSimpleForm_AppealSub.setVisible(false);
                } else {
                    sSimpleForm_AppealResp.setVisible(false);
                    sSimpleForm_AppealSub.setVisible(true);
                }

                var sSimpleForm_AppealRepliedDisplay = that.getView().byId("SimpleForm_AppealRepliedDisplay");
                var sSimpleForm_AppealReplied = that.getView().byId("SimpleForm_AppealReplied");


                if (oData.GreivStatus == "04") {
                    sSimpleForm_AppealRepliedDisplay.setVisible(true);
                    sSimpleForm_AppealReplied.setVisible(false);
                    sSimpleForm_AppealResp.setVisible(true);
                    sSimpleForm_AppealSub.setVisible(false);

                } else {
                    sSimpleForm_AppealRepliedDisplay.setVisible(false);
                    sSimpleForm_AppealReplied.setVisible(false);

                }

                if (oData.GreivStatus == "03") {
                    sSimpleForm_AppealResp.setVisible(true);
                    sSimpleForm_AppealSub.setVisible(false);
                }

                if (oData.GreivStatus == "01") {
                    sSimpleForm_AppealResp.setVisible(false);
                    sSimpleForm_AppealReplied.setVisible(false);
                    ssSimpleForm_AppealResp.setVisible(false);
                }


            },

            onPressSubmitAppealReply: function (evt) {
                var sSimpleForm_AppealReplied = that.getView().byId("SimpleForm_AppealReplied");
                var SimpleForm_AppealRepliedDisplay = that.getView().byId("SimpleForm_AppealRepliedDisplay");

                sSimpleForm_AppealReplied.setVisible(true);
                if (that.GrievData.GreivStatus == "04") {
                    SimpleForm_AppealRepliedDisplay.setVisible(false);
                }
            },


            onDownload1Press: function (evt) {


                //   var sServiceURL = this.getView().getModel().sServiceUrl;
                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                var sSource = oBackEndModel.sServiceUrl + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='1',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownload2Press: function (evt) {

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                var sSource = oBackEndModel.sServiceUrl + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='2',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownloadHOPress: function (evt) {

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                var sSource = oBackEndModel.sServiceUrl + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='6',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownloadAppealPress: function (evt) {

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                var sSource = oBackEndModel.sServiceUrl + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='3',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownloadAppealRepliedPress: function (evt) {

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                var sSource = oBackEndModel.sServiceUrl + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='4',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onUploadHO: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var array = [];
                array.push(oEvent.getParameters().files);


                for (var t = 0; t < array[0].length; t++) {
                    array[0][t].Pernr = sPernr;
                    array[0][t].FileName = array[0][t].name;
                    array[0][t].Size = array[0][t].size;
                    array[0][t].MimeType = array[0][t].type;
                    //  var jmodel = that.getView().getModel("AttachModelAppeal").getData();
                    that.getView().getModel("AttachModel").setData(array[0][t]);
                    //  jmodel.push(array[0][t]);
                }

            },

            onUploadAppealReplied: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var array = [];
                array.push(oEvent.getParameters().files);


                for (var t = 0; t < array[0].length; t++) {
                    array[0][t].Pernr = sPernr;
                    array[0][t].FileName = array[0][t].name;
                    array[0][t].Size = array[0][t].size;
                    array[0][t].MimeType = array[0][t].type;
                    //  var jmodel = that.getView().getModel("AttachModelAppeal").getData();
                    that.getView().getModel("AttachModelRep").setData(array[0][t]);
                    //  jmodel.push(array[0][t]);
                }

            },

            onPressSubmitHO: function (evt) {
                var sAppReason = this.getView().getModel("PromotionGrvDetailsMDL").getProperty("/HoRedressComments");


                //Payload for Submit
                that.GrievData.HoRedressComments = sAppReason;
                that.GrievData.GreivRespDate = new Date();
                that.GrievData.GreivStatus = "02";

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/GrievanceSet", that.GrievData, {
                    success: jQuery.proxy(this._fcreateSuccessHO, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            onSubmitAppealReply: function (evt) {
                var sAppReason = this.getView().getModel("PromotionGrvDetailsMDL").getProperty("/AppealResponse");


                //Payload for Submit
                that.GrievData.AppealResponse = sAppReason;
                that.GrievData.AppealRespDate = new Date();
                that.GrievData.GreivStatus = "04";

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/GrievanceSet", that.GrievData, {
                    success: jQuery.proxy(this._fcreateSuccessAppealReplied, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fcreateSuccessAppealReplied: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();


                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Response Submitted Successfully.");


                    var data = that.getView().getModel("AttachModelRep").getData();
                    var oServiceModel = that.getView().getModel("PromotionReqOData");


                    if (data) {
                        //upload first doc
                        that.slug = that.per + "|" + oData.GrievId + "|4";
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: that.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/AttachmentSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: data,

                            async: true,

                            success: function (oData, response) {
                                that.getView().getModel("AttachModelRep").setData("");
                                that.getView().byId("fileUploader").setValue("");

                            },
                            error: function (error, response) {

                            }

                        });

                    } else {

                    }



                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }


            },



            _fcreateSuccessHO: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();


                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Response Submitted Successfully.");


                    var data = that.getView().getModel("AttachModel").getData();
                    var oServiceModel = that.getView().getModel("PromotionReqOData");


                    if (data) {
                        //upload first doc
                        that.slug = that.per + "|" + oData.GrievId + "|6";
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: that.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/AttachmentSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: data,

                            async: true,

                            success: function (oData, response) {
                                that.getView().getModel("AttachModel").setData("");
                                that.getView().byId("fileUploader3").setValue("");
                                that.getView().byId("GrvResHOId").setValue("");


                            },
                            error: function (error, response) {

                            }

                        });

                    } else {

                    }



                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }


            },



            _fBackEndInvocationError: function (response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            onPressSearch: function (oEvent) {

                var aFilters = [];
                aFilters = (new sap.ui.model.Filter("Approver", sap.ui.model.FilterOperator.EQ, sPernr));

                var aFilters1 = [];
                var sGreivStatus = that.getView().byId("GrvStatusId").getSelectedKey();
                if (sGreivStatus != "") {
                    aFilters1 = (new sap.ui.model.Filter("GreivStatus", sap.ui.model.FilterOperator.EQ, sGreivStatus));

                } else {
                    sap.m.MessageBox.error("Please select Grievance status.");
                }

                var aFilters2 = [];
                var aFilters3 = [];
                var sGrvYear1 = that.getView().byId("GrvYear1").getValue();
                var sGrvYear2 = that.getView().byId("GrvYear2").getValue();
                // aFilters2 = (new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.GE, sGrvYear1 , and = true)); 
                // aFilters3 = (new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.LE, sGrvYear2)); 

                if (sGrvYear1 != "" || sGrvYear2 != "") {
                    var oFilter = new sap.ui.model.Filter({

                        filters: [

                            new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.GE, sGrvYear1),
                            new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.LE, sGrvYear2)

                        ]
                        ,

                        and: false

                    });

                    var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                    oBackEndModel.read("/GrievanceSet", {
                        filters: [aFilters, aFilters1, oFilter],
                        success: (that._fGetReqDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                } else {
                    var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                    oBackEndModel.read("/GrievanceSet", {
                        filters: [aFilters, aFilters1],
                        success: (that._fGetReqDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }

            },

            _fGetReqDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("PromotionListMDL").setData(oData);

            },



        });
    });